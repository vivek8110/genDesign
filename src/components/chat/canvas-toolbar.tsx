// src/components/toolbar.tsx
import { Button } from "../ui/button";
import {
    GalleryHorizontalIcon,
    PencilIcon,
    PlusIcon,
    SquareIcon,
    TypeIcon,
} from "lucide-react";

export default function CanvasToolBar() {
    return (
        <div className="p-2">
            <div className="flex flex-col gap-2 rounded-lg border bg-background p-2">
                <Button variant="outline" size="icon">
                    <PlusIcon />
                </Button>
                <Button variant="ghost" size="icon">
                    <SquareIcon />
                </Button>
                <Button variant="ghost" size="icon">
                    <TypeIcon />
                </Button>
                <Button variant="ghost" size="icon">
                    <PencilIcon />
                </Button>
                {/* <Button variant="ghost" size="icon">
                    <GalleryHorizontalIcon />
                </Button> */}
            </div>
        </div>
    );
}
