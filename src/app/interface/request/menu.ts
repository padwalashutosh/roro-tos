export class Menu {
    name?: string;
    isOpen: boolean;
    description?: string;
    path?: any;
    icon?: any;
    subMenu?: Menu[];
    actions: string[] = [];
}
