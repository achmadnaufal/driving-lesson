import { INPUT } from '../config/constants.js';

export function createControls(scene) {
  const kb = scene.input.keyboard;
  const k = {
    left: kb.addKey(INPUT.keys.left),
    right: kb.addKey(INPUT.keys.right),
    throttle: kb.addKey(INPUT.keys.throttle),
    brake: kb.addKey(INPUT.keys.brake),
    handbrake: kb.addKey(INPUT.keys.handbrake),
    restart: kb.addKey(INPUT.keys.restart),
    menu: kb.addKey(INPUT.keys.menu),
  };

  // Restart should fire as a one-shot, not held
  let restartLatch = false;
  let menuLatch = false;

  return {
    poll() {
      const restartDown = k.restart.isDown;
      const restartTrigger = restartDown && !restartLatch;
      restartLatch = restartDown;

      const menuDown = k.menu.isDown;
      const menuTrigger = menuDown && !menuLatch;
      menuLatch = menuDown;

      return {
        left: k.left.isDown,
        right: k.right.isDown,
        throttle: k.throttle.isDown,
        brake: k.brake.isDown,
        handbrake: k.handbrake.isDown,
        restart: restartTrigger,
        menu: menuTrigger,
      };
    },
  };
}
