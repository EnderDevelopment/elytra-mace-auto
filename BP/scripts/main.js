// Elytra Mace Auto — Wemmbu style (MCPE / Bedrock ScriptAPI)
// - Auto-use firework while gliding (hold boost key / sneak toggle)
// - Auto "stow" elytra right before landing: unequips the elytra and puts
//   the mace in the main hand so the fall damage becomes a mace smash.

import { world, system, EquipmentSlot, EntityDamageCause } from "@minecraft/server";

const CONFIG = {
  boostIntervalTicks: 10,     // fire a firework every N ticks while boosting
  stowBaseHeight: 6.0,        // base stow height (blocks above ground)
  stowHeightPerFallSpeed: 5,  // extra blocks of warning per block/tick of fall speed
  maxStowHeight: 60,          // cap so shallow dives don't stow absurdly early
  minGlideSpeed: 0.5,         // min horizontal speed to count as "boosting"
  chatFeedback: true
};

const boostedPlayers = new Set(); // players who enabled auto-boost (sneak+glide toggle)

function mainHand(pc) {
  return pc.getComponent("minecraft:equippable").getEquipment(EquipmentSlot.Mainhand);
}

function setMainHand(pc, item) {
  pc.getComponent("minecraft:equippable").setEquipment(EquipmentSlot.Mainhand, item);
}

function findItem(pc, typeId) {
  const inv = pc.getComponent("minecraft:inventory").container;
  for (let i = 0; i < inv.size; i++) {
    const it = inv.getItem(i);
    if (it && it.typeId === typeId) return i;
  }
  return -1;
}

function hasOffhandElytra(pc) {
  const eq = pc.getComponent("minecraft:equippable");
  const chest = eq.getEquipment(EquipmentSlot.Chest);
  return chest && chest.typeId === "minecraft:elytra";
}

// Ground distance via raycast straight down
function groundDistance(pc) {
  const hit = pc.getBlockFromViewDirection({ maxDistance: 64, direction: { x: 0, y: -1, z: 0 } });
  if (!hit) return Infinity;
  return pc.location.y - hit.block.location.y;
}

function takeOneFromInventory(pc, typeId) {
  const inv = pc.getComponent("minecraft:inventory").container;
  const idx = findItem(pc, typeId);
  if (idx === -1) return undefined;
  const item = inv.getItem(idx);
  const one = item.clone();
  one.amount = 1;
  if (item.amount <= 1) inv.setItem(idx, undefined);
  else {
    item.amount -= 1;
    inv.setItem(idx, item);
  }
  return one;
}

// ---- Auto firework boost ----
function tryBoost(pc) {
  if (!pc.isGliding) return;
  const vel = pc.getVelocity();
  const horiz = Math.hypot(vel.x, vel.z);
  if (horiz < CONFIG.minGlideSpeed) return;

  const hand = mainHand(pc);
  if (hand && hand.typeId === "minecraft:firework_rocket") {
    pc.getComponent("minecraft:item_use").use(); // use rocket in hand
    return;
  }
  const rocket = takeOneFromInventory(pc, "minecraft:firework_rocket");
  if (rocket) {
    setMainHand(pc, rocket);
    system.runTimeout(() => {
      if (pc.isValid() && pc.isGliding) {
        pc.getComponent("minecraft:item_use").use();
        // put previous item back? keep it simple: rocket stays in hand
      }
    }, 1);
  } else if (CONFIG.chatFeedback && !pc._warnedNoRocket) {
    pc._warnedNoRocket = true;
    pc.onScreenDisplay.setActionBar("§cNo firework rockets left!");
  }
}

// ---- Auto elytra stow for mace smash ----
function tryStow(pc) {
  if (!pc.isGliding || !hasOffhandElytra(pc)) return;
  const d = groundDistance(pc);
  // Trigger height scales with fall speed: at terminal velocity (~3.4 blk/tick)
  // this triggers ~23 blocks up, giving the script enough ticks to swap before impact.
  const fallSpeed = Math.abs(pc.getVelocity().y);
  const triggerHeight = Math.min(
    CONFIG.maxStowHeight,
    CONFIG.stowBaseHeight + fallSpeed * CONFIG.stowHeightPerFallSpeed
  );
  if (d > triggerHeight) return;

  const maceIdx = findItem(pc, "minecraft:mace");
  const inv = pc.getComponent("minecraft:inventory").container;

  // Unequip elytra back into inventory (stops fall-damage-cancel glide)
  const eq = pc.getComponent("minecraft:equippable");
  const elytra = eq.getEquipment(EquipmentSlot.Chest);
  eq.setEquipment(EquipmentSlot.Chest, undefined);
  inv.addItem(elytra);

  // Swap mace into main hand
  if (maceIdx !== -1) {
    const old = mainHand(pc);
    const mace = inv.getItem(maceIdx);
    inv.setItem(maceIdx, old ?? undefined);
    setMainHand(pc, mace);
  } else if (CONFIG.chatFeedback) {
    pc.onScreenDisplay.setActionBar("§eLanded! (no mace in inventory)");
  }
  pc.onScreenDisplay.setActionBar("§6SMASH!");
}

// ---- Damage hardening: after stow, mace smash bonus applies via vanilla logic ----
world.afterEvents.entityHurt.subscribe((ev) => {
  const pc = ev.hurtEntity;
  if (pc?.typeId !== "minecraft:player") return;
  if (ev.damageSource.cause === EntityDamageCause.fall) {
    const hand = mainHand(pc);
    if (hand && hand.typeId === "minecraft:mace") {
      pc.onScreenDisplay.setActionBar(`§aMACE SMASH! §f-§c${Math.round(ev.damage)}§f HP`);
    }
  }
});

// ---- Toggle: sneak twice quickly on ground toggles auto-boost ----
world.afterEvents.playerStartSneaking.subscribe((pc) => {
  const now = system.currentTick;
  const last = pc._lastSneak ?? -999;
  if (now - last < 10 && !pc.isGliding) {
    const on = !boostedPlayers.has(pc.id);
    if (on) boostedPlayers.add(pc.id); else boostedPlayers.delete(pc.id);
    pc.onScreenDisplay.setActionBar(on ? "§aAuto-boost ON" : "§7Auto-boost OFF");
    pc._lastSneak = -999;
  } else {
    pc._lastSneak = now;
  }
});

system.runInterval(() => {
  for (const pc of world.getAllPlayers()) {
    if (!pc.isValid()) continue;
    if (boostedPlayers.has(pc.id)) tryBoost(pc);
    tryStow(pc);
    if (!pc.isGliding) pc._warnedNoRocket = false;
  }
}, CONFIG.boostIntervalTicks);

world.sendMessage("§bElytra Mace Auto loaded. §fSneak twice to toggle auto-boost.");
