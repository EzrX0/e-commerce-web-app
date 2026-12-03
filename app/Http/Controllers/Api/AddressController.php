<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class AddressController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            $request->user()->addresses()->orderByDesc('is_default')->latest()->get()
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'label' => 'nullable|string|max:100',
            'street' => 'required|string|max:255',
            'city' => 'required|string|max:100',
            'postal_code' => 'required|string|max:30',
            'is_default' => 'sometimes|boolean',
        ]);

        if (! empty($validated['is_default'])) {
            $request->user()->addresses()->update(['is_default' => false]);
        }

        $address = $request->user()->addresses()->create($validated);

        return response()->json($address, 201);
    }

   public function destroy(Request $request, int $id)
    {
        $address = $request->user()->addresses()->findOrFail($id);

        if ($address->orders()->exists()) {
            return response()->json([
                'message' => 'This address is used by an existing order and cannot be removed.',
            ], 409);
        }

        $address->delete();

        return response()->json(['message' => 'Address deleted']);
    }
}
