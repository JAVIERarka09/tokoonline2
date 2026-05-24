"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getCookie } from "@/lib/helper";

const ProductAddPage = () => {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        nama_barang: "",  
        deskripsi: "",
        harga: "",
        stok: "",
        image: null as File | null,
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        setFormData(prev => ({ ...prev, image: file }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const token = await getCookie("token");
            
            if (!token) {
                alert("Token tidak ditemukan. Silakan login kembali.");
                return;
            }

            const submitData = new FormData();
            submitData.append("nama_barang", formData.nama_barang);
            submitData.append("deskripsi", formData.deskripsi);
            submitData.append("harga", formData.harga);
            submitData.append("stok", formData.stok);
            if (formData.image) {
                submitData.append("image", formData.image);
            }

            const apiUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/admin/insertbarang`;
            const response = await fetch(apiUrl, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                },
                body: submitData,
            });

            const result = await response.json();

            if (response.ok && result.status === true) {
                alert(result.message || "Produk berhasil ditambahkan!");
                router.push("/admin/product");
                router.refresh();
            } else {
                alert(result.message || "Gagal menambahkan produk");
            }
        } catch (error) {
            console.error("Error:", error);
            alert("Terjadi kesalahan saat menambahkan produk");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="max-w-lg w-full bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-extrabold text-gray-900">Tambah Barang</h1>
                    <p className="text-gray-500 mt-2 text-sm">Masukkan detail informasi produk baru secara lengkap.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Nama Barang */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-semibold text-gray-700">Nama Barang</label>
                        <input 
                            type="text" 
                            name="nama_barang"
                            required
                            className="border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 placeholder:text-gray-400"
                            value={formData.nama_barang}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Deskripsi */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-semibold text-gray-700">Deskripsi</label>
                        <textarea 
                            name="deskripsi"
                            required
                            placeholder="Tuliskan spesifikasi atau keterangan produk..."
                            className="border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none resize-none text-gray-900 placeholder:text-gray-400 min-h-[100px]"
                            value={formData.deskripsi}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Container Harga & Stok */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-semibold text-gray-700">Harga (Rp)</label>
                            <input 
                                type="number" 
                                name="harga"
                                required
                                placeholder="0"
                                className="border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
                                value={formData.harga}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-semibold text-gray-700">Stok Barang</label>
                            <input 
                                type="number" 
                                name="stok"
                                required
                                placeholder="0"
                                className="border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
                                value={formData.stok}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    {/* Gambar */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-semibold text-gray-700">Gambar Produk</label>
                        <input 
                            type="file" 
                            accept="image/*"
                            required
                            className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-white
                            file:mr-4 file:py-2.5 file:px-4 file:rounded-l-lg file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                            onChange={handleFileChange}
                        />
                    </div>

                    <button 
                        type="submit" 
                        disabled={isLoading}
                        className={`w-full text-white font-semibold py-3 px-4 rounded-lg transition-all mt-6 shadow-md ${
                            isLoading ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 active:scale-[0.98]"
                        }`}
                    >
                        <span className="flex items-center justify-center gap-2">
                            {isLoading ? (
                                <>
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Menyimpan...
                                </>
                            ) : (
                                "Simpan Barang"
                            )}
                        </span>
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ProductAddPage;