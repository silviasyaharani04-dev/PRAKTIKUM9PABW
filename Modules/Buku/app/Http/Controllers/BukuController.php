<?php

namespace Modules\Buku\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Modules\Buku\Http\Requests\StoreBookRequest;
use Modules\Buku\Http\Requests\UpdateBookRequest;
use Modules\Buku\Models\Book;

class BukuController extends Controller
{
    public function index(Request $request)
    {
        $books = Book::query()
            ->when($request->string('search'), fn ($query, $search) => $query->where('judul', 'like', "%{$search}%")->orWhere('penulis', 'like', "%{$search}%"))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Buku/Index', [
            'books' => $books,
            'filters' => ['search' => $request->string('search')->toString()],
        ]);
    }

    public function store(StoreBookRequest $request)
    {
        Book::create($request->validated());
        return to_route('buku.index')->with('success', 'Buku berhasil ditambahkan.');
    }

    public function update(UpdateBookRequest $request, Book $book)
    {
        $book->update($request->validated());
        return back()->with('success', 'Buku berhasil diubah.');
    }

    public function destroy(Book $book)
    {
        $book->delete();
        return back()->with('success', 'Buku berhasil dihapus.');
    }
}
