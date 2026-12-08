import { it, expect, vi } from 'vitest';

// The module checks for Notification support on load: stub first, then import fresh.
async function setup(permission) {
  const shown = [];
  if (permission) {
    vi.stubGlobal('Notification', class {
      static permission = permission;
      static requestPermission = vi.fn();
      constructor(title, options) { shown.push({ title, ...options }); }
    });
  }
  vi.resetModules();
  return { shown, ...(await import('../js/notifications.js')) };
}

const msg = { title: 'Time to get up!', body: 'Stand up.' };

it('asks for permission only when undecided', async () => {
  const { requestNotificationPermission } = await setup('default');
  requestNotificationPermission();
  expect(Notification.requestPermission).toHaveBeenCalledOnce();

  const granted = await setup('granted');
  granted.requestNotificationPermission();
  expect(Notification.requestPermission).not.toHaveBeenCalled();
});

it('notifies only when allowed', async () => {
  const allowed = await setup('granted');
  allowed.notify('stand', msg);
  expect(allowed.shown).toEqual([{ ...msg, tag: 'stand', requireInteraction: true }]);

  const denied = await setup('denied');
  denied.notify('stand', msg);
  expect(denied.shown).toEqual([]);
});

it('does nothing in browsers without notifications', async () => {
  const { requestNotificationPermission, notify } = await setup(null);
  expect(() => { requestNotificationPermission(); notify('stand', msg); }).not.toThrow();
});
