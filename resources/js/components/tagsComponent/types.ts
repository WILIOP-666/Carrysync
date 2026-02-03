export interface TagItem {
    id: number;
    name: string;
    color: string;
    is_active: boolean;
}

export interface TagGroup {
    id: string;
    title: string;
    can_add_new: boolean;
    items: TagItem[];
}
