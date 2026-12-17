import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { useEffect, useState } from 'react';

type Loan = { id: number; nama_peminjam: string; judul_buku: string; tanggal_pinjam: string; tanggal_kembali: string | null; status: 'Dipinjam' | 'Dikembalikan'; file_path?: string; file_url?: string };

const empty = { nama_peminjam: '', judul_buku: '', tanggal_pinjam: '', tanggal_kembali: '', status: 'Dipinjam' as 'Dipinjam' | 'Dikembalikan', bukti: null as File | null };

export default function Index() {
    const [loans, setLoans] = useState<Loan[]>([]);
    const [form, setForm] = useState(empty);
    const [editing, setEditing] = useState<number | null>(null);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [message, setMessage] = useState('');

    const csrf = () => decodeURIComponent(document.cookie.split('; ').find(row => row.startsWith('XSRF-TOKEN='))?.split('=')[1] || '');
    const load = async () => {
        const response = await fetch('/api/peminjaman', { credentials: 'same-origin', headers: { Accept: 'application/json' } });
        if (response.ok) setLoans((await response.json()).data);
    };
    useEffect(() => { load(); }, []);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrors({}); setMessage('');
        const body = new FormData();
        Object.entries(form).forEach(([key, value]) => {
            if (key === 'bukti') { if (value) body.append('bukti', value as Blob); }
            else if (value !== null && value !== '') body.append(key, String(value));
        });
        if (editing) body.append('_method', 'POST');
        const response = await fetch(editing ? `/api/peminjaman/${editing}` : '/api/peminjaman', {
            method: 'POST', credentials: 'same-origin',
            headers: { Accept: 'application/json', 'X-XSRF-TOKEN': csrf() },
            body,
        });
        const data = await response.json();
        if (response.status === 422) setErrors(data.errors || {});
        else if (!response.ok) setMessage(data.message || 'Terjadi kesalahan.');
        else {
            setMessage(data.message);
            setForm(empty); setEditing(null); await load();
        }
    };
    const edit = (loan: Loan) => {
        setEditing(loan.id);
        setForm({ nama_peminjam: loan.nama_peminjam, judul_buku: loan.judul_buku, tanggal_pinjam: loan.tanggal_pinjam, tanggal_kembali: loan.tanggal_kembali || '', status: loan.status, bukti: null });
    };
    const remove = async (id: number) => {
        if (!confirm('Hapus peminjaman ini?')) return;
        const response = await fetch(`/api/peminjaman/${id}`, { method: 'DELETE', credentials: 'same-origin', headers: { Accept: 'application/json', 'X-XSRF-TOKEN': csrf() } });
        const data = await response.json();
        if (response.ok) { setMessage(data.message); await load(); }
        else setMessage(data.message || 'Gagal menghapus.');
    };
    const error = (field: string) => errors[field]?.map((text, i) => <p key={i} className="text-sm text-red-600">{text}</p>);

    return (
        <AppLayout breadcrumbs={[{ title: 'Peminjaman', href: '/peminjaman' }]}>
            <Head title="Peminjaman" />
            <div className="p-6 space-y-6">
                {message && <div className="rounded border border-blue-300 bg-blue-50 p-3 text-blue-700">{message}</div>}
                <form onSubmit={submit} className="grid gap-3 rounded border p-4 md:grid-cols-3">
                    <div><label className="block text-sm">Nama peminjam</label><input className="w-full rounded border p-2" value={form.nama_peminjam} onChange={e => setForm({ ...form, nama_peminjam: e.target.value })} />{error('nama_peminjam')}</div>
                    <div><label className="block text-sm">Judul buku</label><input className="w-full rounded border p-2" value={form.judul_buku} onChange={e => setForm({ ...form, judul_buku: e.target.value })} />{error('judul_buku')}</div>
                    <div><label className="block text-sm">Tanggal pinjam</label><input type="date" className="w-full rounded border p-2" value={form.tanggal_pinjam} onChange={e => setForm({ ...form, tanggal_pinjam: e.target.value })} />{error('tanggal_pinjam')}</div>
                    <div><label className="block text-sm">Tanggal kembali</label><input type="date" className="w-full rounded border p-2" value={form.tanggal_kembali} onChange={e => setForm({ ...form, tanggal_kembali: e.target.value })} />{error('tanggal_kembali')}</div>
                    <div><label className="block text-sm">Status</label><select className="w-full rounded border p-2" value={form.status} onChange={e => setForm({ ...form, status: e.target.value as 'Dipinjam' | 'Dikembalikan' })}><option>Dipinjam</option><option>Dikembalikan</option></select>{error('status')}</div>
                    <div><label className="block text-sm">Bukti (jpg/png/pdf, maks 2 MB)</label><input type="file" accept=".jpg,.jpeg,.png,.pdf" className="w-full rounded border p-2" onChange={e => setForm({ ...form, bukti: e.target.files?.[0] || null })} />{error('bukti')}</div>
                    <button className="rounded bg-blue-600 px-4 py-2 text-white md:col-span-3">{editing ? 'Simpan Perubahan' : 'Tambah Peminjaman'}</button>
                </form>
                <div className="overflow-x-auto rounded border"><table className="w-full"><thead className="bg-neutral-100"><tr>{['Peminjam','Buku','Pinjam','Kembali','Status','Bukti','Aksi'].map(h => <th key={h} className="p-3 text-left">{h}</th>)}</tr></thead><tbody>{loans.map(loan => <tr key={loan.id} className="border-t"><td className="p-3">{loan.nama_peminjam}</td><td className="p-3">{loan.judul_buku}</td><td className="p-3">{loan.tanggal_pinjam}</td><td className="p-3">{loan.tanggal_kembali || '-'}</td><td className="p-3">{loan.status}</td><td className="p-3">{loan.file_url ? <a className="text-blue-600 underline" href={loan.file_url} target="_blank">Lihat</a> : '-'}</td><td className="p-3 space-x-2"><button className="text-blue-600" onClick={() => edit(loan)}>Ubah</button><button className="text-red-600" onClick={() => remove(loan.id)}>Hapus</button></td></tr>)}</tbody></table></div>
            </div>
        </AppLayout>
    );
}
