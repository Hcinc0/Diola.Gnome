import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Meta from 'gi://Meta';
import Shell from 'gi://Shell';
import St from 'gi://St';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

const EFFECT = 'diola-live-backdrop';
const FROSTED = 'diola-frosted';
const GLASS_APPS = new Set(['org.gnome.nautilus', 'io.github.hcinc0.diolagnome']);

function blur(radius, brightness) {
    return new Shell.BlurEffect({mode: Shell.BlurMode.BACKGROUND, radius, brightness});
}

export default class NeoTactile extends Extension {
    enable() {
        this._chrome = new Map();
        this._windows = new Map();
        this._a11y = new Gio.Settings({schema_id: 'org.gnome.desktop.a11y.interface'});
        this._signals = [
            [Main.uiGroup, Main.uiGroup.connect('child-added', () => this._queueChrome())],
            [Main.uiGroup, Main.uiGroup.connect('child-removed', () => this._queueChrome())],
            [Main.overview, Main.overview.connect('showing', () => this._queueChrome())],
            [global.window_manager, global.window_manager.connect('map',
                (_manager, actor) => this._addWindow(actor))],
            [this._a11y, this._a11y.connect('changed::high-contrast', () => this._refresh())],
        ];
        this._refresh();
    }

    _refresh() {
        if (this._a11y.get_boolean('high-contrast')) {
            for (const actor of this._chrome.keys())
                this._removeChrome(actor);
            for (const actor of this._windows.keys())
                this._removeWindow(actor);
            return;
        }

        this._queueChrome();
        for (const actor of global.get_window_actors())
            this._addWindow(actor);
    }

    _queueChrome() {
        if (this._chromeSource || this._a11y.get_boolean('high-contrast'))
            return;
        this._chromeSource = GLib.idle_add(GLib.PRIORITY_DEFAULT_IDLE, () => {
            this._chromeSource = 0;
            if (!this._a11y.get_boolean('high-contrast'))
                this._findChrome();
            return GLib.SOURCE_REMOVE;
        });
    }

    _findChrome() {
        this._addChrome(Main.panel, 22, 0.80);
        // Dock actors are created by Ubuntu Dock at runtime. Shell popovers
        // live under uiGroup alongside them.
        const queue = [...Main.uiGroup.get_children()];
        while (queue.length) {
            const actor = queue.pop();
            if (actor.has_style_class_name?.('dash-background')) {
                this._addChrome(actor, 28, 0.80);
            } else if (actor.has_style_class_name?.('popup-menu-content') ||
                       actor.has_style_class_name?.('quick-settings') ||
                       actor.has_style_class_name?.('notification-banner')) {
                this._addChrome(actor, 32, 0.76);
            } else if (actor !== Main.panel && actor !== global.window_group) {
                queue.push(...actor.get_children());
            }
        }
        // Panel menus can already exist before they are shown.
        for (const indicator of Object.values(Main.panel.statusArea)) {
            const box = indicator.menu?.box;
            if (box)
                this._addChrome(box, 32, 0.76);
        }
    }

    _addChrome(actor, radius, brightness) {
        if (this._chrome.has(actor))
            return;

        let surface = actor;
        while (surface && surface.get_parent() !== Main.uiGroup)
            surface = surface.get_parent();
        if (!surface)
            return;

        // A sibling samples the stage even when BoxPointer animates a
        // popover in its own offscreen buffer.
        const background = new St.Widget({name: EFFECT, reactive: false, visible: false});
        background.add_effect_with_name(EFFECT, blur(radius, brightness));
        Main.uiGroup.insert_child_below(background, surface);
        actor.add_style_class_name(FROSTED);
        this._chrome.set(actor, background);

        const inset = actor === Main.panel ? 0 : 6;
        const syncGeometry = () => {
            const [x, y] = actor.get_transformed_position();
            const [width, height] = actor.get_transformed_size();
            const [originX, originY] = Main.uiGroup.get_transformed_position();
            background.set_position(x - originX + inset, y - originY + inset);
            background.set_size(Math.max(0, width - 2 * inset), Math.max(0, height - 2 * inset));
            background.opacity = actor.get_paint_opacity();
            background.visible = actor.mapped && width > 2 * inset && height > 2 * inset;
        };
        actor.connectObject(
            'notify::allocation', syncGeometry,
            'notify::mapped', syncGeometry,
            'notify::opacity', syncGeometry,
            'destroy', () => {
                this._chrome.delete(actor);
                background.destroy();
            }, background);
        if (surface !== actor) {
            surface.connectObject(
                'notify::allocation', syncGeometry,
                'notify::opacity', syncGeometry,
                'notify::translation-x', syncGeometry,
                'notify::translation-y', syncGeometry,
                background);
        }
        syncGeometry();
    }

    _removeChrome(actor) {
        const background = this._chrome.get(actor);
        actor.remove_style_class_name(FROSTED);
        this._chrome.delete(actor);
        background.destroy();
    }

    _addWindow(actor) {
        if (this._windows.has(actor) || this._a11y.get_boolean('high-contrast'))
            return;
        const window = actor.meta_window;
        const ids = [window?.get_gtk_application_id(), window?.get_wm_class()];
        if (window?.get_window_type() !== Meta.WindowType.NORMAL ||
            !ids.some(id => GLASS_APPS.has(id?.toLowerCase())))
            return;

        // Put the effect behind the app's Wayland surface so its widgets stay sharp.
        const background = new St.Widget({name: EFFECT, reactive: false});
        background.add_effect_with_name(EFFECT, blur(36, 0.84));
        actor.insert_child_at_index(background, 0);

        const syncGeometry = () => {
            const frame = window.get_frame_rect();
            const buffer = window.get_buffer_rect();
            const inset = window.is_fullscreen() || window.is_maximized() ? 0 : 5;
            background.set_position(frame.x - buffer.x + inset, frame.y - buffer.y + inset);
            background.set_size(Math.max(0, frame.width - 2 * inset),
                Math.max(0, frame.height - 2 * inset));
        };
        const position = window.connect('position-changed', syncGeometry);
        const size = window.connect('size-changed', syncGeometry);
        const destroy = actor.connect('destroy', () => {
            window.disconnect(position);
            window.disconnect(size);
            this._windows.delete(actor);
        });
        this._windows.set(actor, {background, window, position, size, destroy});
        syncGeometry();
    }

    _removeWindow(actor) {
        const {background, window, position, size, destroy} = this._windows.get(actor);
        actor.disconnect(destroy);
        window.disconnect(position);
        window.disconnect(size);
        background.destroy();
        this._windows.delete(actor);
    }

    disable() {
        for (const [object, id] of this._signals)
            object.disconnect(id);
        if (this._chromeSource) {
            GLib.source_remove(this._chromeSource);
            this._chromeSource = 0;
        }
        for (const actor of this._chrome.keys())
            this._removeChrome(actor);
        for (const actor of this._windows.keys())
            this._removeWindow(actor);
        this._signals = [];
        this._a11y = null;
    }
}
