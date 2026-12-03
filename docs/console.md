# Device console

[Add and switch](#add-and-switch) · [Edit or remove](#edit-or-remove) · [Connection](#connection)

## Add and switch

Choose **Add instance**, enter a custom name and a URL or IP address, then choose **Add instance** in the dialog. Select another tab to load that device. Arrow keys move between tabs; Enter or Space activates the focused tab. Escape cancels the dialog. All browsers share the server’s saved list. Reload to see changes made in another browser. Reloading or restarting the server restores the list in creation order and selects its first device.

## Edit or remove

Select a tab and choose **Edit** to change its name or destination. Renaming keeps the console open. Choose **Remove** and confirm the device name to remove its tab. The device itself is unaffected.

## Connection

Each tab opens the device at its saved address in an iframe. **Open device directly** opens the same address in a new tab. Bare IP addresses use HTTP. Switching tabs replaces the previous console; selection does not indicate that the device is online.

A device that blocks iframe embedding must be reached through a proxy such as [simple-proxy](https://git.l.an/dev/simple-proxy). Save the proxy URL as the device address.
