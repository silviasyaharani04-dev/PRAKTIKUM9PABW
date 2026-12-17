<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Modules\Buku\Models\Book;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@sipustaka.test'],
            ['name' => 'Administrator', 'password' => Hash::make('password'), 'role' => 'admin']
        );
        User::updateOrCreate(
            ['email' => 'user@sipustaka.test'],
            ['name' => 'Anggota', 'password' => Hash::make('password'), 'role' => 'user']
        );

        $books = [
            ['judul' => 'Pemrograman Web', 'penulis' => 'Adrian Setiawan', 'penerbit' => 'Informatika', 'tahun_terbit' => 2024, 'stok' => 8],
            ['judul' => 'Basis Data', 'penulis' => 'Siti Nurhaliza', 'penerbit' => 'Erlangga', 'tahun_terbit' => 2023, 'stok' => 5],
            ['judul' => 'Algoritma dan Struktur Data', 'penulis' => 'Budi Santoso', 'penerbit' => 'Andi', 'tahun_terbit' => 2022, 'stok' => 6],
            ['judul' => 'Rekayasa Perangkat Lunak', 'penulis' => 'Rina Putri', 'penerbit' => 'Gramedia', 'tahun_terbit' => 2024, 'stok' => 4],
            ['judul' => 'Jaringan Komputer', 'penulis' => 'Dimas Prakoso', 'penerbit' => 'Prenada', 'tahun_terbit' => 2021, 'stok' => 7],
        ];
        foreach ($books as $book) Book::updateOrCreate(['judul' => $book['judul']], $book);
    }
}
