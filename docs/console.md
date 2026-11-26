# Device console

[Add and switch](#add-and-switch) · [Edit or remove](#edit-or-remove) · [Connection](#connection)

## Add and switch

Choose **Add instance**, enter a custom name and a URL or IP address, then choose **Add instance** in the dialog. Select another tab to load that device. Arrow keys move between tabs; Enter or Space activates the focused tab. Escape cancels the dialog. All browsers share the server’s saved list. Reload to see changes made in another browser. Reloading or restarting the server restores the list in creation order and selects its first device.

## Edit or remove

Select a tab and choose **Edit** to change its name or destination. Renaming keeps the console open. Choose **Remove** and confirm the device name to remove its tab. The device itself is unaffected.

## Connection

Bare IPv4 and IPv6 addresses use HTTP. For a reverse proxy, enter its full URL, such as `https://jetkvm.example.com/`. Both the iframe and **Open device directly** use that destination. The proxy must permit framing by Mothership for the iframe to work. If embedding is blocked or the console stays blank, use the direct link. Switching tabs replaces the previous console; selection does not indicate that the device is online.
