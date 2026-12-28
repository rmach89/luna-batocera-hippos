# Changelog

Every version of the Amazon Luna add-on for Batocera and HippOS. Each version is a git tag; install one with `LUNA_REF=<tag>` (see the README).

## 1.0.27

- **"Save logs for help" is gone: Send to the developer replaces it.** Settings > Help and maintenance > Send to the developer already sends the app's logs (with sign-in details, emails, IPs and profile names hidden) straight to the developer as a GitHub issue, with no GitHub account needed, and shows exactly what is sent first. The zip it made in the share folder isn't needed any more. The bug report form on GitHub now points there too.

## 1.0.26

- **Works alongside BUA (Batocera Unofficial Add-ons).** BUA Doctor took the `luna` service (which puts the F1 shortcuts and carousel art back at every boot) for one of a removed add-on and ticked it for removal; it no longer does. BUA's symlink_manager linked a source file from the add-on's `lib/` folder into `/usr/lib`, and BUA Doctor then reported it as a missing library; that file is no longer installed (an update removes it and the link). Run the way BUA's menu runs an installer, the installer no longer replaces BUA's own clean-up, which left a temporary folder in `/tmp` after every install.
- **Send to the developer.** Settings > Help and maintenance > Send to the developer turns your logs into an issue on this app's GitHub Issues page, with no GitHub account needed (through the relay rmach89's other apps use). It first checks that sending is set up ("Not available yet" otherwise, before you type anything), says it's for problems with the app itself and not with how a game streams, asks for a short title and what happened (with the on-screen keyboard), and collects the app's logs (`luna-app.log`, `luna.log`, the install and update logs), Batocera's `es_launch_stderr.log` and `es_launch_stdout.log`, and the computer's details. Logins, tokens, names, email, IP and MAC addresses are blanked (version numbers stay), everything that will be sent is shown with a note that the issue is public, and nothing is sent until you press Send. Then it shows the issue's number and link, or the relay's own message (for example the limit of 5 a day). In all 18 languages.
- **Uninstall from Settings; no uninstaller in F1 any more.** Settings > Help and maintenance > Uninstall Amazon Luna: left / right chooses what's kept for a reinstall (sign-ins and settings, the settings only, or nothing), A twice uninstalls, and the app closes. With a child's or teen's profile set up it asks for the adult PIN on the app's own PIN screen (so a PIN can now always be entered, with a controller too). Launch Single Game stays for your other systems. F1 > Applications now has just "Amazon Luna" and "Amazon Luna Settings"; an update removes the old "Amazon Luna Uninstaller".
- **Choose what's at the top of the game list.** Settings > EmulationStation > Show in the game list: both "Amazon Luna" and "Amazon Luna Settings" (the default), only one of them, or neither, for when you'd rather just see your games. It applies while the list holds games; with none listed both stay, so the Luna system stays in the carousel. Changing only this doesn't fetch the list again, and updates keep your choice.
- **Installed from BUA, BUA does the uninstalling.** Settings then shows no Uninstall, only where to uninstall it. That stays so through the app's own updates; installed some other way, Settings has Uninstall again. Through BUA, when a child's or teen's profile is set up (the uninstaller needs the adult PIN, which BUA can't take), it says to remove those profiles in the app first, which asks for the PIN.

## 1.0.24

- **ARM devices (R36S and other handhelds) tell Luna what they really are.** As a "Windows PC" with a phone's graphics chip and 1 GB of memory, Luna's game player failed as a game started; plain Chromium on the same device, which says it's Chromium on Linux, starts games. On ARM the app now says the same as that browser (Chromium on Linux, its real chip and memory). PCs keep the Windows identity, where games start. `luna_identity` in config.json (`auto`, `windows` or `linux`) picks it by hand; the log says which is in use.

## 1.0.23

- **Games start on low-memory devices (R36S and other handhelds).** With under 2 GB of memory, Luna's page turned its storage cache off, and its game player then failed ("No such file or directory") right after finding a network path, just before it would ask for a game machine, so the game spun forever. Pages are now told the device has a desktop PC's memory (8 GB), along with the rest of the Windows identity, so Luna takes the same path it does on a PC.

## 1.0.22

- **More in the log for "a game won't start":** the game connection's search for a network path (what it finds, any problem reaching Luna's network servers, and a note if it's still searching after 20 seconds) and its signalling steps. On the R36S the connection is set up and then goes no further: Luna waits for this search before asking for a game machine.

## 1.0.21

- **More in the log for "a game won't start":** where the browser engine keeps its data (the kind of drive and its free space), whether Luna's page can store data (IndexedDB) and how much room it has, the details of errors the page doesn't catch, which video formats the game's connection can receive, and each step of setting up that connection (and why one fails). On the R36S, Luna's game player stops with a "No such file or directory" error from its own storage just as the game's connection opens, and Luna warned that its storage was off.

## 1.0.20

- **More in the log for "a game won't start":** what Luna shows in its dialogs and alerts (a device or connection message, a queue), the game's video connection as it opens and connects, and the game's video starting to play, and requests that fail or that Luna's servers refuse (the address only, no sign-in details).

## 1.0.19

- **Games on devices whose graphics chip the engine won't use (R36S and other small ARM handhelds).** Such a device had no WebGL at all, which Luna's game player needs; it now gets WebGL drawn by the processor instead. (Slower than a graphics chip, but it lets the game start.)
- **Luna may keep the screen on during a game** (it asks for that as a game starts; the app used to say no).
- More in the log: what Luna's page can use for drawing and video decoding, and where each of Luna's own errors comes from.
- **The D-pad goes where you point it** with "Move around Luna with the app" on (and on Amazon's sign-in pages): down goes to what's below, not along the row first; with nothing that way it stays put.

## 1.0.18

- **More in the log for "a game won't start":** what the device's graphics and video decoding can do, Luna's own errors and warnings, where Luna goes (a game's page, starting a game), permissions the app didn't give, and any helper process that dies.
- Fixed: the app's own notes from Luna's pages lost their first two letters in the log.

## 1.0.17

- **Luna's own pages on small screens.** Luna's site doesn't lay itself out for a 640 x 480 screen (its "Who's playing" screen ended up off to the side), so on a small screen its pages are zoomed out until they see a screen of at least 1024 x 600.

## 1.0.16

- **On-screen keyboard fits small screens.** It takes at most 60% of the screen's height and is scaled down as a whole on smaller screens, so the page and the box you're typing in stay visible above it. On a handheld (640 x 480) it also drops the name and help lines to give the keys the room.
- **The app's other bits on Luna's pages fit small screens too:** the message box (it now wraps instead of running off the sides), the "Back to Amazon Luna" button, the game list progress, stream stats and the in-game quick settings panel are scaled down on a handheld's screen.

## 1.0.15

- **"Press B to close the cookie notice"** shows at the bottom of the screen while Luna's cookie notice is up and a controller is connected (in all 18 languages).

## 1.0.14

- **R36S D-pad fixed.** Its D-pad comes after a function key in the handheld's button order, so every direction was off by one (down did left, up did down, right did nothing). It's now read in the right order on the app's screens and handed to Luna that way.
- **B (or Esc) closes Luna's cookie notice.** With a controller Luna doesn't take, there was no way past it.

## 1.0.13

- **No scroll bar along the bottom of small screens.** The app's own screens can't be scrolled sideways any more and don't show scroll bars (you move through them with the D-pad).

## 1.0.12

- **Small screens (R36S and other 640 x 480 handhelds):** the app's own screens (the welcome screen, Settings, messages) zoom out to fit the screen instead of being cut off at the sides.
- **Handheld controls work on Luna's pages.** A handheld's built-in controls (R36S and the like) weren't in a layout the browser knows, so Luna ignored them (you couldn't even close the cookie notice). They're now handed to Luna as a standard Xbox controller, as the app's own screens already read them.

## 1.0.11

- **The update button always gets the newest version.** Installed from a tag (`LUNA_REF`), Settings → Updates used to stay on that tag; it now always updates to the newest version, like every other install. (A device installed pinned to v1.0.5–v1.0.9 needs the install command run once to get this.)

## 1.0.10

- **Linking your EA account works.** "Sign in to your EA Account" and "Create a free EA Account" on Luna were stopped with "That page isn't available here", because the app only opened Amazon's own pages. EA's sign-in pages (and the security check they show) are now allowed, and so are Ubisoft's and GOG's for as long as Luna still links them. Everything else stays blocked.

## 1.0.9

- **" Amazon Luna Settings" in luna's game list**, right under " Amazon Luna": it opens the app's settings screen straight away, like the F1 > Applications shortcut. It's left out only when Launch Single Game opens the app the moment luna is picked (that needs a single entry, and the list isn't seen then).
- **Adding a game to "Games I pick" with the controller is now LT + RT (L2 + R2)**, held for a second on the game's Luna page (was LB + RB + LT + RT). It never fires while a game is streaming, so holding both triggers in a game is safe. F8 still works.

## 1.0.8

- **Fixes Luna's "Unsupported OS" when starting a game.** The user agent already said Chrome on Windows, but pages could still see Linux in `navigator.platform`, and `navigator.userAgentData` was missing altogether (no current Chrome lacks it). Every page, every frame from another site (sign-in, the game) and every background worker is now told it's Google Chrome on 64-bit Windows 11: user agent, `navigator.platform`, `navigator.userAgentData` and the `Sec-CH-UA` headers all agree.

## 1.0.7

- **3D game boxes are back** (Settings → EmulationStation game list → 3D game boxes). Each case is drawn from the game's own picture on Luna, with the round Luna logo and AMAZON LUNA on top and the game's name on the spine. Only pictures that fit a case get one (a tall cover that loses at most a fifth of its width or height); a game with a wide banner picture keeps its flat picture. Drawn by `gamebox3d.py` with Pillow, or by the app itself when Pillow isn't there.

## 1.0.7

- **3D game boxes are back** (Settings → EmulationStation game list → 3D game boxes). A game whose Luna picture fits a game case (a tall cover, losing at most a fifth of it) gets a black case with the Amazon Luna header, a purple line and its name on the spine; a game with a wide picture keeps its flat one. Drawn on the device from Luna's own pictures (with Pillow, or by the app when Pillow isn't there); nothing else is downloaded.

## 1.0.6

- **HippOS: themes added later get the carousel art.** EmulationStation runs `luna-theme-art.sh` when it starts (from `/userdata/system/configs/emulationstation/scripts/start/`). It only touches `/userdata/themes`, never replaces a file a theme already has, and stops at once when no theme has changed since the last time. HippOS's built-in themes ship the luna art themselves. The uninstaller removes what it added.

## 1.0.5

- **Pinned installs stay pinned.** Installed with `LUNA_REF=<tag>`, Settings → Updates follows that tag instead of main (saved in `update-ref`, like the Xbox Cloud Gaming app), and applying an update keeps the pin. Installing without `LUNA_REF` goes back to following main.
- **Shares an Electron that's already on the device** (Batocera and HippOS): another add-on's, or an app BUA installed unpacked, found in `/userdata/system/add-ons`. Its files are hard-linked, so nothing is downloaded and no extra space is used. Engine updates use it too when it's at least as new; otherwise they download as before. The installer only mentions it when a copy is really there. `LUNA_NO_SHARED_ELECTRON=1` turns this off.

## 1.0.4

- **HippOS: nothing goes into the system area any more.** No `sudo` copy of the carousel logo into HippOS's built-in theme (HippOS ships the luna art itself) and no `apt-get`; the start script earlier versions added is removed. If the browser engine lacks a library, the installer names the Debian packages to report instead.
- **Fixed versions:** every version is a git tag; `LUNA_REF=<tag>` installs exactly that one.
- **MIT license** added.

## 1.0.3

- **One-command install, straight from the repository.** `curl -fsSL https://raw.githubusercontent.com/rmach89/luna-batocera-hippos/main/install.sh | bash` works out whether it's on Batocera or HippOS, downloads the newest version of the repository's main branch, installs it and cleans up. No zips and no releases any more; the old `/userdata/Amazon Luna` folder is removed if it's there.
- **Updates come from the repository too:** Settings → Updates compares the app with the version on the main branch and downloads that.
- **HippOS:** the installer refuses anything that isn't Batocera or HippOS; files made when it's run as root are handed to HippOS's user (1000:100), so EmulationStation and the app can use them.

## 1.0.2

- **Signing in with a passkey account works.** The app's browser engine can't finish a passkey sign-in on Linux, so Amazon could leave you on a "use your passkey" or "scan this QR code" page with no way forward. The app now hides passkeys from Amazon's sign-in pages, so Amazon offers its password page (and its one-time code) instead. Your passkeys stay on your account for your other devices. To let Amazon offer them anyway: `"amazon_passkeys": true` in config.json.
- **The controller keeps working when the Luna window isn't focused** (for example just after an app screen or the on-screen keyboard closes): Luna keeps getting the controller, and the stream keeps running at full speed, as in Chrome.

## 1.0.1

- 4K upscaling is back (64-bit PCs): Luna sends at most 1080p, and the upscaler draws the game at your TV's full resolution and sharpens it on the graphics chip. Its size and sharpness are in Settings > Picture and in quick settings.
- Video clean-up is back: softens the blocks compression leaves in flat areas.
- Both are in quick settings during a game too, and safe mode and the low-power settings turn them off.

## 1.0.0

First version, built from the Xbox Cloud Gaming add-on (v1.2.8).

- A fullscreen Amazon Luna app of its own (no Chrome needed), controller-only from start to finish, with the on-screen keyboard for signing in to Amazon.
- Luna in every country it's offered (Settings > Region), and only Amazon's own sites.
- Luna's games in EmulationStation's list: All Luna games, or Games I pick (F8 or LB + RB + LT + RT on a game's page). Each with its name, description and picture from Luna. Picking one opens its page and presses Play.
- Picture options (sharpening, Clarity boost, contrast, saturation, brightness), stream stats, quick settings and screenshots in a game.
- Settings > Controller > Move around Luna with the app, in case Luna's pages don't follow the controller on your setup.
- Back up and restore, safe mode, low-power settings, updates from Settings, logs for help.
- Not carried over from the Xbox app (they relied on how Xbox's site works): resolution, region unlock, split screen, profiles, 3D game boxes, instant replay and the Xbox dashboard options.
