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

GNOME Shell blurs the actual scene behind the top bar, Ubuntu Dock, Shell menus, Files, and Diola windows while their controls stay sharp. The theme also styles the overview and host GTK apps. The Shell extension targets GNOME 50. GTK 4 palette overrides use the CSS features available in Ubuntu 26.04, and GTK 3 apps receive matching controls. Sandboxed and non-GTK apps can follow their own theme.

### Activate and verify the live glass effect

1. From the repository directory, run these commands in a terminal in your GNOME session.

   ```sh
   ./diola-gnome install
   ./diola-gnome apply neo-tactile
   ./diola-gnome theme enable
   ```

   The preset sets the dark appearance, blue Yaru icons when available, and the bottom dock shown in the preview. The theme command configures the Shell extension and adds Diola's GTK stylesheet import. In the app, the equivalent is selecting the **Neo-Tactile** preset and clicking **Apply**, then turning on **Appearance → Neo-Tactile desktop**.

2. Save open work, select **Log Out** from the system menu at the top right, and sign back in. This starts the GNOME Shell session that loads the newly installed extension on Wayland.

3. Open a terminal in the repository directory and verify the running theme.

   ```sh
   ./diola-gnome theme status
   gnome-extensions info diola-neo-tactile@hcinc0.github.io
   ```

   Diola reports `Neo-Tactile is active in GNOME Shell.` and GNOME reports `State: ACTIVE`. If Diola reports that the theme is configured and asks you to sign out, complete step 2. If Diola says user extensions are turned off, open **Extensions** from the app menu and turn them on.

To turn off the theme, use the same switch or run `./diola-gnome theme disable`. Sign out and back in to refresh Shell and open apps.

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
