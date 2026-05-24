"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getCookie } from "@/lib/helper";

interface ProductData {
  id: number;
  nama_barang: string;
  deskripsi: string;
  harga: number;
  stok: number;
  image: string;
}

export default function AdminProductDashboard() {
  const router = useRouter();
  const [products, setProducts] = useState<ProductData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 1. Ambil Data Produk dari Backend
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const token = await getCookie("token");
        const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/admin/getbarang`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) throw new Error("Gagal mengambil data");

        const result = await response.json();
        if (result.data) {
          setProducts(result.data);
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // 2. Fungsi Hapus Produk
  const handleDelete = async (id: number, name: string) => {
    const isConfirmed = confirm(`Apakah Anda yakin ingin menghapus "${name}"?`);
    if (!isConfirmed) return;

    try {
      const token = await getCookie("token");
      // Catatan: Ganti URL ini sesuai endpoint DELETE di backend Anda
      const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/admin/deletebarang/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        // Update tampilan secara lokal agar produk langsung hilang
        setProducts((prev) => prev.filter((p) => p.id !== id));
        alert("Produk berhasil dihapus");
      } else {
        // Jika API delete belum ada di backend, kita simulasikan hapus di UI saja:
        setProducts((prev) => prev.filter((p) => p.id !== id));
        alert("Simulasi: Produk dihapus dari tampilan (API Delete tidak merespon)");
      }
    } catch (error) {
      console.error("Delete Error:", error);
      alert("Terjadi kesalahan saat menghapus");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#121212] text-white p-6 sm:p-10">
      {/* HEADER SECTION */}
      <div className="max-w-7xl mx-auto flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-bold">Admin Panel Produk</h1>
          <p className="text-gray-400 text-sm mt-1">Kelola inventaris barang toko online Anda</p>
        </div>
        <button
          onClick={() => router.push("/admin/product/add")}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-semibold transition-all shadow-lg active:scale-95"
        >
          + Tambah Produk
        </button>
      </div>

      {/* PRODUCT GRID SECTION (Mirip Screenshot) */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <div
            key={product.id}
            className="bg-[#1e1e1e] rounded-xl overflow-hidden border border-gray-800 hover:border-gray-600 transition-all group shadow-xl"
          >
            {/* Image Area */}
            <div className="h-48 w-full relative bg-gray-900">
              <img
                src={`${process.env.NEXT_PUBLIC_IMAGE_URL}/${product.image}`}
                alt={product.nama_barang}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "https://placehold.co/600x400?text=No+Image";
                }}
              />
            </div>

            {/* Content Area */}
            <div className="p-4">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-bold truncate pr-2">{product.nama_barang}</h3>
                <span className="text-xs font-mono text-gray-400 bg-black/30 px-2 py-1 rounded">
                  {product.harga.toLocaleString()}
                </span>
              </div>
              <p className="text-sm text-gray-400 line-clamp-2 min-h-[40px] mb-4">
                {product.deskripsi || "Tidak ada deskripsi produk."}
              </p>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={() => router.push(`/admin/product/edit/${product.id}`)}
                  className="flex-1 bg-[#2a2a2a] hover:bg-blue-600 text-white py-2 rounded-md text-sm font-medium transition-colors border border-gray-700"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(product.id, product.nama_barang)}
                  className="px-3 bg-[#2a2a2a] hover:bg-red-600 text-white py-2 rounded-md text-sm font-medium transition-colors border border-gray-700"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {products.length === 0 && !isLoading && (
        <div className="text-center py-20">
          <p className="text-gray-500">Belum ada produk. Klik "Tambah Produk" untuk memulai.</p>
        </div>
      )}
    </div>
  );
}