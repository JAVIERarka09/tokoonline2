"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { getCookie } from "@/lib/helper";

interface ProductData {
    id: number;
    nama_barang: string;
    deskripsi: string;
    harga: number;
    stok: number;
    image: string;
}

const ProductEditPage = () => {
    const router = useRouter();
    const params = useParams();
    const productId = params?.id as string;
    
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [formData, setFormData] = useState({
        nama_barang: "",
        deskripsi: "",
        harga: "",
        stok: "",
        image: null as File | null,
        currentImage: "",
    });

    // Ambil data produk yang akan diedit
    useEffect(() => {
        // PERBAIKAN: Jangan lakukan fetch jika ID belum siap/terbaca oleh Next.js
        if (!productId || productId === "[id]") return;

        const fetchProduct = async () => {
            try {
                const token = await getCookie("token");
                if (!token) return;
                
                // PERBAIKAN: Menggunakan backtick (`) untuk string interpolation
                const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/admin/getbarang`, {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                    },
                });
                
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                
                const result = await response.json();
                
                if (result.data) {
                    const product = result.data.find((p: ProductData) => p.id === parseInt(productId));
                    
                    if (product) {
                        setFormData({
                            nama_barang: product.nama_barang,
                            deskripsi: product.deskripsi || "",
                            harga: product.harga.toString(),
                            stok: product.stok.toString(),
                            image: null,
                            currentImage: product.image,
                        });
                    } else {
                        alert("Produk tidak ditemukan");
                        router.push("/admin/product");
                    }
                } else {
                    alert("Gagal mengambil data produk");
                }
            } catch (error) {
                console.error("Error fetching product:", error);
                alert("Terjadi kesalahan saat mengambil data produk");
                router.push("/admin/product");
            } finally {
                setIsFetching(false);
            }
        };
        
        fetchProduct();
    }, [productId, router]);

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

            // PERBAIKAN: Menggunakan backtick (`) untuk string interpolation sesuai Postman Anda
            const apiUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/admin/updatebarang/${productId}`;
            
            console.log("Mengirim ke:", apiUrl);

            const submitData = new FormData();
            submitData.append("nama_barang", formData.nama_barang);
            submitData.append("deskripsi", formData.deskripsi);
            submitData.append("harga", formData.harga);
            submitData.append("stok", formData.stok);
            
            if (formData.image) {
                submitData.append("image", formData.image);
            }

            const response = await fetch(apiUrl, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                },
                body: submitData,
            });

            console.log("Response status:", response.status);
            
            const responseText = await response.text();
            console.log("Response text:", responseText);
            
            let result;
            try {
                result = JSON.parse(responseText);
            } catch {
                result = { message: responseText, status: response.ok };
            }

            if (response.ok && (result.status === true || result.status === undefined)) {
                alert(result.message || "Produk berhasil diupdate!");
                router.push("/admin/product");
                router.refresh();
            } else {
                alert(result.message || `Gagal mengupdate produk (HTTP ${response.status})`);
            }
        } catch (error) {
            console.error("Error:", error);
            alert("Terjadi kesalahan saat mengupdate produk");
        } finally {
            setIsLoading(false);
        }
    };

    if (isFetching) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600 dark:text-gray-400">Memuat data produk...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
            <div className="max-w-2xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Produk</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Ubah informasi produk yang sudah ada
                    </p>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <form onSubmit={handleSubmit} className="p-6 space-y-5">
                        <div className="space-y-1">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Nama Produk <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="nama_barang"
                                value={formData.nama_barang}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                                placeholder="Masukkan nama produk"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Deskripsi
                            </label>
                            <textarea
                                name="deskripsi"
                                value={formData.deskripsi}
                                onChange={handleChange}
                                rows={4}
                                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors resize-none"
                                placeholder="Masukkan deskripsi produk"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Harga <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400">
                                        Rp
                                    </span>
                                    <input
                                        type="number"
                                        name="harga"
                                        value={formData.harga}
                                        onChange={handleChange}
                                        required
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                                        placeholder="0"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Stok <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    name="stok"
                                    value={formData.stok}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                                    placeholder="0"
                                />
                            </div>
                        </div>

                        {formData.currentImage && (
                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Gambar Saat Ini
                                </label>
                                <div className="relative w-32 h-32 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-600">
                                    <img
                                        src={`${process.env.NEXT_PUBLIC_IMAGE_URL}/${formData.currentImage}`}
                                        alt="Current product"
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = "https://placehold.co/400x400?text=No+Image";
                                        }}
                                    />
                                </div>
                            </div>
                        )}

                        <div className="space-y-1">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Ganti Gambar (Opsional)
                            </label>
                            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-lg hover:border-blue-500 transition-colors">
                                <div className="space-y-1 text-center">
                                    {formData.image ? (
                                        <>
                                            <div className="text-green-600 dark:text-green-400">
                                                <svg className="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                </svg>
                                                <p className="text-sm mt-2">{formData.image.name}</p>
                                                <p className="text-xs text-gray-500">
                                                    {(formData.image.size / 1024).toFixed(2)} KB
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setFormData(prev => ({ ...prev, image: null }))}
                                                className="mt-2 text-sm text-red-600 hover:text-red-700"
                                            >
                                                Hapus
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                                                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m-6-4l4-4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                            <div className="flex text-sm text-gray-600 dark:text-gray-400">
                                                <label className="relative cursor-pointer bg-white dark:bg-gray-700 rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none">
                                                    <span>Upload gambar baru</span>
                                                    <input
                                                        type="file"
                                                        onChange={handleFileChange}
                                                        accept="image/*"
                                                        className="sr-only"
                                                    />
                                                </label>
                                                <p className="pl-1">atau drag and drop</p>
                                            </div>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                Kosongkan jika tidak ingin mengubah gambar
                                            </p>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3 pt-4">
                            <button
                                type="button"
                                onClick={() => router.back()}
                                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isLoading ? (
                                    <>
                                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Menyimpan...
                                    </>
                                ) : (
                                    "Update Produk"
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ProductEditPage;