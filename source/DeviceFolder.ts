import Folder from "./components/Folder"
import UINode from "./components/Node"
import { I18n } from "./Settings";

interface DeviceInfo {
	deviceName: string
	children: UINode[]
}

export default class DeviceFolder extends Folder {
	constructor (i18n : I18n, device : DeviceInfo) {
		super({
			children: device.children,
			title : device.deviceName,
			tooltip : device.deviceName,
			fadeInEnabled : false,
		});
	}
}
