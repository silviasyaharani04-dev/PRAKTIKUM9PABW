<?php

namespace Modules\Peminjaman\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Modules\Peminjaman\Http\Requests\StorePeminjamanRequest;
use Modules\Peminjaman\Http\Requests\UpdatePeminjamanRequest;
use Modules\Peminjaman\Models\Peminjaman;

class PeminjamanController extends Controller
{
    public function index()
    {
        return Inertia::render('Peminjaman/Index');
    }

    public function list()
    {
        return response()->json([
            'data' => Peminjaman::latest()->get()->map(fn ($item) => [
                ...$item->toArray(),
                'file_url' => $item->file_path ? Storage::disk('public')->url($item->file_path) : null,
            ]),
        ]);
    }

    public function store(StorePeminjamanRequest $request)
    {
        $data = $request->validated();
        unset($data['bukti']);
        if ($request->hasFile('bukti')) {
            $data['file_path'] = $request->file('bukti')->store('bukti-peminjaman', 'public');
        }
        $item = Peminjaman::create($data);
        return response()->json(['message' => 'Peminjaman berhasil ditambahkan.', 'data' => $item], 201);
    }

    public function update(UpdatePeminjamanRequest $request, Peminjaman $peminjaman)
    {
        $data = $request->validated();
        unset($data['bukti']);
        if ($request->hasFile('bukti')) {
            if ($peminjaman->file_path) Storage::disk('public')->delete($peminjaman->file_path);
            $data['file_path'] = $request->file('bukti')->store('bukti-peminjaman', 'public');
        }
        $peminjaman->update($data);
        return response()->json(['message' => 'Peminjaman berhasil diubah.', 'data' => $peminjaman]);
    }

    public function destroy(Peminjaman $peminjaman)
    {
        if ($peminjaman->file_path) Storage::disk('public')->delete($peminjaman->file_path);
        $peminjaman->delete();
        return response()->json(['message' => 'Peminjaman berhasil dihapus.']);
    }
}
