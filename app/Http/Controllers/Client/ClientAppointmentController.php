<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class ClientAppointmentController extends Controller
{
        // DATA DUMMY
       public function store(Request $request, $clientId)
    {
        return redirect()->back()->with('success', 'Appointment saved!');
    }
    


}
