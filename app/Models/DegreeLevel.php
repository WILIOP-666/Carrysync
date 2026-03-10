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
            get: function () {
                $normalized = strtolower(trim((string) $this->name));
                $normalized = preg_replace('/\s+/', ' ', $normalized);

                return match (true) {
                    $normalized === 'school' =>
                        'bg-[#EEF2F6] text-[#667085] border-[#D0D5DD]',

                    $normalized === 'high school' =>
                        'bg-[#FEE4E2] text-[#D92D20] border-[#FECDCA]',

                    $normalized === 'certificate' =>
                        'bg-[#FEF0C7] text-[#B54708] border-[#F9DBAF]',

                    $normalized === 'diploma' =>
                        'bg-[#D1FADF] text-[#067647] border-[#ABEFC6]',

                    in_array($normalized, ['advance diploma', 'advanced diploma'], true) =>
                        'bg-[#F5F3FF] text-[#6B56B8] border-[#6B56B8]',

                    $normalized === 'graduate diploma' =>
                        'bg-[#F5F5F7] text-[#1D0B56] border-[#1D0B56]',

                    $normalized === 'bachelor' =>
                        'bg-[#FCE7F3] text-[#BE185D] border-[#FBCFE8]',

                    $normalized === 'master' =>
                        'bg-[#ECFCCB] text-[#3F6212] border-[#BEF264]',

                    in_array($normalized, ['master research', 'master (research)'], true) =>
                        'bg-[#FFF4E5] text-[#F79009] border-[#FED7AA]',

                    in_array($normalized, ['phd', 'ph.d', 'doctorate'], true) =>
                        'bg-[#FDEAD7] text-[#B25A1D] border-[#E7C09F]',

                    $normalized === 'non aqf award' =>
                        'bg-[#E0F7FA] text-[#0E7490] border-[#A5F3FC]',

                    default =>
                        'bg-muted text-muted-foreground border-border',
                };
            },
        );
    }

    // Pastikan accessor ini selalu ikut saat model diubah jadi JSON (untuk Inertia)
    protected $appends = ['color_style'];
}
