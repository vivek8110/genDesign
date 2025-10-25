// src/components/header.tsx
import { Avatar, AvatarFallback } from "../ui/avatar";
import { H4 } from "../ui/typography";

export default function Header() {
    return (
        <header className="flex h-16 items-center border-b px-4">
            <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                    <AvatarFallback>LO</AvatarFallback>
                </Avatar>
                <H4>Untitled</H4>
            </div>
            <div className="ml-auto flex items-center gap-2">
                {/* Icons on the right */}
            </div>
        </header>
    );
}
