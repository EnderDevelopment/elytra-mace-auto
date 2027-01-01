# ElytraMaceAuto — Minecraft Bedrock Add-on

ElytraMaceAuto is a Minecraft Bedrock Edition add-on (behavior pack with a Script API module plus a matching resource pack) that automates the popular "Wemmbu-style" elytra + mace playstyle. While you glide, it automatically uses firework rockets from your inventory to boost you, and right before you hit the ground it unequips the elytra and swaps a mace into your main hand so the fall converts into a vanilla mace smash instead of ordinary fall damage. It works on Minecraft Bedrock 1.21.70+ in worlds, realms, and dedicated servers that allow behavior packs and scripts.

## Install

1. Download or clone this repository. You get two packs:
   - `BP/` — the behavior pack (contains the script logic in `BP/scripts/main.js`).
   - `RP/` — the resource pack (pack icon and resources).
2. On Windows: copy both folders into `com.mojang/development_behavior_packs` and `com.mojang/development_resource_packs` respectively, or zip each folder (with `manifest.json` at the zip root) and rename to `.mcpack`, then open them with Minecraft.
3. On mobile/console: import the `.mcpack` files directly, or deploy via a Bedrock Dedicated Server's `behavior_packs` and `resource_packs` folders.
4. Create or edit a world, activate the **Elytra Mace Auto** behavior pack (and the resource pack if you want the icon), and enable the experiment "Beta APIs" if your version requires it.
5. Load the world. You should see the message "Elytra Mace Auto loaded." in chat.

## Use

1. Equip an elytra in your chest slot and keep a mace and firework rockets in your inventory.
2. Start gliding with the elytra as usual.
3. Double-sneak while on the ground to toggle **auto-boost** on or off (an action bar message confirms the state). When enabled, the add-on automatically uses firework rockets while you glide — either from your main hand or straight from your inventory.
4. Dive toward the ground. Shortly before impact (the trigger height scales with your fall speed, capped at 60 blocks), the add-on automatically stows the elytra and puts the mace in your main hand, so landing triggers a mace smash. The action bar shows "SMASH!" and afterwards reports the smash damage.
5. If you run out of rockets while boosting, you get an action bar warning. If no mace is in your inventory when you dive, you still land normally and get a warning.

Notes: stow triggers automatically every time you glide with an elytra equipped (no toggle needed for the mace swap); only auto-boost is toggled by double-sneaking. Editing `CONFIG` at the top of `BP/scripts/main.js` lets you tune boost interval, stow heights, and feedback messages.

---

More Minecraft Bedrock add-on projects by EnderDevelopment: https://github.com/EnderDevelopment

Project page: https://dash.enderdevelopment.com/community/0e3b6041-5dca-4b60-8a0d-043bcb403921?utm_source=github&utm_medium=readme&utm_campaign=auto_publish&utm_content=0e3b6041-5dca-4b60-8a0d-043bcb403921
