import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

type User = { id: number; name: string; email: string; role: 'admin' | 'user' };

export default function Index({ users }: { users: User[] }) {
    const { auth, flash } = usePage<{ auth: { user: User }; flash: { success?: string } }>().props;
    const [editing, setEditing] = useState<User | null>(null);
    const form = useForm({ name: '', email: '', password: '', role: 'user' as 'admin' | 'user' });
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) form.put(`/users/${editing.id}`, { onSuccess: () => { form.reset(); setEditing(null); } });
        else form.post('/users', { onSuccess: () => form.reset() });
    };
    const edit = (user: User) => { setEditing(user); form.setData({ name: user.name, email: user.email, password: '', role: user.role }); };

    return (
        <AppLayout breadcrumbs={[{ title: 'Pengguna', href: '/users' }]}>
            <Head title="Pengguna" />
            <div className="p-6 space-y-6">
                {flash?.success && <div className="rounded border border-green-300 bg-green-50 p-3 text-green-700">{flash.success}</div>}
                <form onSubmit={submit} className="grid gap-3 rounded border p-4 md:grid-cols-4">
                    {(['name', 'email', 'password'] as const).map(field => <div key={field}><label className="block text-sm">{field}</label><input type={field === 'password' ? 'password' : 'text'} className="w-full rounded border p-2" value={form.data[field]} onChange={e => form.setData(field, e.target.value)} />{form.errors[field] && <p className="text-sm text-red-600">{form.errors[field]}</p>}</div>)}
                    <div><label className="block text-sm">role</label><select className="w-full rounded border p-2" value={form.data.role} onChange={e => form.setData('role', e.target.value as 'admin' | 'user')}><option value="user">user</option><option value="admin">admin</option></select>{form.errors.role && <p className="text-sm text-red-600">{form.errors.role}</p>}</div>
                    <button className="rounded bg-blue-600 px-4 py-2 text-white md:col-span-4">{editing ? 'Simpan Perubahan' : 'Tambah Pengguna'}</button>
                </form>
                <table className="w-full rounded border"><thead><tr>{['Nama','Email','Role','Aksi'].map(h => <th key={h} className="p-3 text-left">{h}</th>)}</tr></thead><tbody>{users.map(user => <tr key={user.id} className="border-t"><td className="p-3">{user.name}</td><td className="p-3">{user.email}</td><td className="p-3">{user.role}</td><td className="p-3 space-x-2"><button className="text-blue-600" onClick={() => edit(user)}>Ubah</button>{auth.user.id !== user.id && <button className="text-red-600" onClick={() => confirm('Hapus pengguna ini?') && router.delete(`/users/${user.id}`)}>Hapus</button>}</td></tr>)}</tbody></table>
            </div>
        </AppLayout>
    );
}
