<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;

class DegreeLevel extends Model
{
    protected $guarded = [];

    /**
     * Accessor untuk mendapatkan class warna berdasarkan nama degree sesuai Figma.
     * Frontend: {edu.degree_level.color_style}
     */
    protected function colorStyle(): Attribute
    {
        return Attribute::make(
            get: fn () => match (strtolower($this->name)) {
                'school'            => 'bg-slate-50 text-slate-600 border-slate-200',
                'high school'       => 'bg-red-50 text-red-600 border-red-200',
                'certificate'       => 'bg-orange-50 text-orange-600 border-orange-200',
                'diploma'           => 'bg-emerald-50 text-emerald-600 border-emerald-200',
                'advance diploma'   => 'bg-indigo-50 text-indigo-600 border-indigo-200',
                'graduate diploma'  => 'bg-purple-50 text-purple-600 border-purple-200',
                'bachelor'          => 'bg-rose-50 text-rose-600 border-rose-200',
                'master'            => 'bg-lime-50 text-lime-700 border-lime-200',
                'master research'   => 'bg-orange-50 text-orange-700 border-orange-300',
                'phd'               => 'bg-orange-100 text-orange-800 border-orange-400',
                'non aqf award'     => 'bg-cyan-50 text-cyan-600 border-cyan-200',
                default             => 'bg-gray-100 text-gray-700 border-gray-200',
            },
        );
    }

    // Pastikan accessor ini selalu ikut saat model diubah jadi JSON (untuk Inertia)
    protected $appends = ['color_style'];
}