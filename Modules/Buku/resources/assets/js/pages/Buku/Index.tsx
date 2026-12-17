import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

type Book = { id: number; judul: string; penulis: string; penerbit: string; tahun_terbit: number; stok: number };
type Props = { books: { data: Book[]; links: { url: string | null; label: string; active: boolean }[] }; filters: { search: string } };

export default function Index({ books, filters }: Props) {
    const { auth, flash } = usePage<{ auth: { user: { role: string } }; flash: { success?: string } }>().props;
    const isAdmin = auth.user.role === 'admin';
    const [editing, setEditing] = useState<Book | null>(null);
    const [search, setSearch] = useState(filters.search);
    const form = useForm({ judul: '', penulis: '', penerbit: '', tahun_terbit: new Date().getFullYear(), stok: 0 });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            form.put(`/buku/${editing.id}`, { onSuccess: () => { form.reset(); setEditing(null); } });
        } else {
            form.post('/buku', { onSuccess: () => form.reset() });
        }
    };
    const edit = (book: Book) => { setEditing(book); form.setData({ judul: book.judul, penulis: book.penulis, penerbit: book.penerbit, tahun_terbit: book.tahun_terbit, stok: book.stok }); };

    return (
        <AppLayout breadcrumbs={[{ title: 'Buku', href: '/buku' }]}>
            <Head title="Buku" />
            <div className="p-6 space-y-6">
                {(flash?.success) && <div className="rounded border border-green-300 bg-green-50 p-3 text-green-700">{flash.success}</div>}
                <div className="flex gap-2">
                    <input className="rounded border p-2" value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari judul atau penulis" />
                    <button className="rounded bg-blue-600 px-4 py-2 text-white" onClick={() => router.get('/buku', { search })}>Cari</button>
                </div>
                {isAdmin && (
                    <form onSubmit={submit} className="grid gap-3 rounded border p-4 md:grid-cols-5">
                        {(['judul', 'penulis', 'penerbit', 'tahun_terbit', 'stok'] as const).map(field => (
                            <div key={field}>
                                <label className="block text-sm font-medium">{field.replace('_', ' ')}</label>
                                <input type={field === 'tahun_terbit' || field === 'stok' ? 'number' : 'text'} className="w-full rounded border p-2"
                                    value={form.data[field]} onChange={e => form.setData(field, field === 'tahun_terbit' || field === 'stok' ? Number(e.target.value) : e.target.value)} />
                                {form.errors[field] && <p className="text-sm text-red-600">{form.errors[field]}</p>}
                            </div>
                        ))}
                        <button className="rounded bg-blue-600 px-4 py-2 text-white md:col-span-5" disabled={form.processing}>{editing ? 'Simpan Perubahan' : 'Tambah Buku'}</button>
                    </form>
                )}
                <div className="overflow-x-auto rounded border">
                    <table className="w-full text-left">
                        <thead className="bg-neutral-100"><tr>{['Judul','Penulis','Penerbit','Tahun','Stok', ...(isAdmin ? ['Aksi'] : [])].map(h => <th key={h} className="p-3">{h}</th>)}</tr></thead>
                        <tbody>{books.data.map(book => <tr key={book.id} className="border-t">
                            <td className="p-3">{book.judul}</td><td className="p-3">{book.penulis}</td><td className="p-3">{book.penerbit}</td><td className="p-3">{book.tahun_terbit}</td><td className="p-3">{book.stok}</td>
                            {isAdmin && <td className="p-3 space-x-2"><button className="text-blue-600" onClick={() => edit(book)}>Ubah</button><button className="text-red-600" onClick={() => confirm('Hapus buku ini?') && router.delete(`/buku/${book.id}`)}>Hapus</button></td>}
                        </tr>)}</tbody>
                    </table>
                </div>
                <div className="flex gap-1">{books.links.map((link, i) => <button key={i} disabled={!link.url} className={`rounded border px-3 py-1 ${link.active ? 'bg-blue-600 text-white' : ''}`} onClick={() => link.url && router.get(link.url)} dangerouslySetInnerHTML={{ __html: link.label }} />)}</div>
            </div>
        </AppLayout>
    );
}
