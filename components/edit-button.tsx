// components/edit-button.tsx
"use client";

import { Pencil } from "lucide-react";
import Link from "next/link";

interface EditButtonProps {
    productId: number;
}

export function EditButton({ productId }: EditButtonProps) {
    return (
        <Link href={`/admin/product/edit/${productId}`}>
            <button className="h-8 w-8 rounded-full bg-blue-600 hover:bg-blue-700 flex items-center justify-center shadow-lg transition-all">
                <Pencil size={16} height="bold" className="text-white" />
            </button>
        </Link>
    );
}