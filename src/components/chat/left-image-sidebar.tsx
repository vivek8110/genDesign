"use client";

import { H4 } from "../ui/typography";
import { useGeneratedImages } from "@/hooks/use-generated-images";
import { useParams } from "next/navigation";
import { Skeleton } from "../ui/skeleton";
import { ScrollArea } from "../ui/scroll-area";
import Image from "next/image";

export default function LeftImageSidebar() {
    const params = useParams();
    const projectId = params?.projectId as string;
    const { images, loading } = useGeneratedImages(projectId);    

    return (
        <aside className="hidden w-72 h-auto flex-col border bg-muted/40 p-4 lg:flex rounded-lg">
            <div className="mb-4 flex items-center justify-between">
                <p>History layer</p>
            </div>
            
            <ScrollArea className="flex-1 max-h-48">
                {loading ? (
                    <div className="space-y-2">
                        
                        <Skeleton className="h-12 w-full rounded-md" />
                        <Skeleton className="h-12 w-full rounded-md" />
                    </div>
                ) : images.length === 0 ? (
                    <div className="flex h-24 items-center justify-center rounded-md border bg-muted text-muted-foreground">
                        <p>No layers yet</p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {images.map((image: any, index: number) => (
                            <div
                                key={image?.id}
                                className="flex items-center gap-3 p-2 rounded-md border bg-background hover:bg-muted/50 cursor-pointer transition-colors"
                            >
                                <div className="relative w-10 h-10 overflow-hidden rounded border">
                                    <Image
                                        src={image?.publicUrl}
                                        alt="Layer thumbnail"
                                        fill
                                        className="object-cover"
                                        sizes="40px"
                                    />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium truncate">
                                        {image?.chatTitle || ''}
                                        </p>
                                    <p className="text-xs text-muted-foreground truncate">
                                        {image.createdAt ? new Date(image.createdAt).toLocaleDateString() : ''}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </ScrollArea>
        </aside>
    );
}
