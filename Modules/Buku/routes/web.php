<?php

use Illuminate\Support\Facades\Route;
use Modules\Buku\Http\Controllers\BukuController;

Route::middleware(['auth'])->group(function () {
    Route::get('buku', [BukuController::class, 'index'])->name('buku.index');
    Route::middleware('role:admin')->group(function () {
        Route::post('buku', [BukuController::class, 'store'])->name('buku.store');
        Route::put('buku/{book}', [BukuController::class, 'update'])->name('buku.update');
        Route::delete('buku/{book}', [BukuController::class, 'destroy'])->name('buku.destroy');
    });
});
