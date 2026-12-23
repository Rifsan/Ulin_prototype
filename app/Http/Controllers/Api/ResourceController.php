<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Resource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ResourceController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(
            Resource::orderBy('id')->get()->map(fn ($r) => $r->toApiArray())->all()
        );
    }

    public function update(Request $request, string $id): JsonResponse
    {
        if (!in_array($request->input('roleId'), ['admin_instansi', 'koordinator', 'admin_ulin'], true)) {
            return response()->json(['error' => 'Hanya Admin Instansi, Koordinator, atau Admin ULIN yang dapat menambah stok logistik.'], 403);
        }
        $amount = (int) floor((float) $request->input('addStock', 0));
        if ($amount <= 0 || $amount > 1000) {
            return response()->json(['error' => 'Jumlah penambahan stok harus antara 1 hingga 1000.'], 400);
        }
        $item = Resource::where('code', $id)->first();
        if (!$item) {
            return response()->json(['error' => 'Item logistik tidak ditemukan.'], 404);
        }
        $item->stock += $amount;
        $item->capacity = max($item->capacity, $item->stock);
        $item->save();

        return response()->json($item->toApiArray());
    }
}
