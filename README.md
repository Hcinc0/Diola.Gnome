# Diola GNOME

Personalize your Ubuntu GNOME desktop from one settings window. The optional **Neo-Tactile** theme uses translucent surfaces with live background blur and cobalt controls.

![Neo-Tactile applied to GNOME and the Files app](diola-gnome-preview.png)

The preview uses *Big Dipper* by Hajime Mizuno as its desktop wallpaper. [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

## Install

Clone and install from a terminal in your GNOME session.

```sh
git clone https://github.com/Hcinc0/Diola.Gnome.git
cd Diola.Gnome
./diola-gnome install
```

Open **Diola GNOME** from the applications menu or run `./diola-gnome` from the repository. The sidebar opens **Appearance**, **Dock**, and **Top Bar**. Choose a preset or edit the controls, then select **Apply**.

Diola was tested with Ubuntu 26.04 and GNOME 50. It uses Python 3, PyGObject, GTK 4.10+, and libadwaita 1.4+. If your Ubuntu installation is missing the Python bindings or graphical dependencies, use APT to install them.

```sh
sudo apt install python3-gi gir1.2-gtk-4.0 gir1.2-adw-1
```

Accent colors require a GNOME version that exposes that setting. The dock controls require Ubuntu Dock or Dash to Dock to be enabled. For older GTK apps using Yaru, Diola also switches the installed light/dark variant when available.

## Neo-Tactile desktop

Turn on **Appearance → Neo-Tactile desktop**, then sign out and back in. GNOME Shell blurs the actual scene behind the top bar, Ubuntu Dock, Shell menus, Files, and Diola windows while their controls stay sharp. The theme also styles the overview and host GTK apps. The Shell extension targets GNOME 50. GTK 4 palette overrides use the CSS features available in Ubuntu 26.04, and GTK 3 apps receive matching controls. Sandboxed and non-GTK apps can follow their own theme.

Run `./diola-gnome theme status` to check the running session. After the first installation, use **Log Out** in the GNOME system menu and sign back in to load the Shell extension. The status command will then report that Neo-Tactile is active in GNOME Shell.

The theme switch works independently of presets. Choose the **Neo-Tactile** preset as well for the dark appearance, blue Yaru icons when available, and compact dock at the bottom shown in the preview. Neo-Tactile preserves existing GTK settings by adding its own stylesheet import.

To turn off the theme, use the same switch or run `./diola-gnome theme disable`. Sign out and back in to refresh Shell and open apps. GNOME must allow user extensions for the Shell styling to appear.

## Presets

| Preset | Style | Accent | Dock |
| --- | --- | --- | --- |
| Midnight | Dark | Blue | Bottom, 40 px icons |
| Daylight | Light | Green | Bottom, 44 px icons |
| Neo-Tactile | Dark | Blue | Bottom, 42 px icons |

All three presets use a compact, always-visible dock. You can adjust any of the controls before applying. Choosing a wallpaper uses the selected local image for both light and dark styles. Keep it at the same path for GNOME to continue displaying it.

## Terminal commands

Run these from the repository, or use `~/.local/bin/diola-gnome` after a default installation.

```sh
./diola-gnome status
./diola-gnome apply midnight --dry-run
./diola-gnome apply neo-tactile
./diola-gnome theme enable
./diola-gnome theme status
./diola-gnome restore
```

## Restore, update, or uninstall

**Restore** returns only the settings Diola changed to their values before the first Diola change. This includes any of those settings you subsequently changed elsewhere. A fresh backup cycle starts after restoration. Diola saves the backup under `${XDG_STATE_HOME:-$HOME/.local/state}/diola-gnome/`.

To update, pull the latest files and run `./diola-gnome install` again. To uninstall, run `./diola-gnome uninstall`. Run **Restore** first if you also want your previous settings back. Uninstall removes Diola, the theme, and its own GTK stylesheet imports. It keeps the settings backup available for later restoration.
