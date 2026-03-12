<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InterestedService extends Model
{
    /**
     * The primary key for this model.
     * Default is 'id' — we override it because our table uses 'service_id'.
     */
    protected $primaryKey = 'service_id';

    /**
     * The columns that are allowed to be mass-assigned.
     * (Used by InterestedService::create([...]) and $model->update([...]))
     */
    protected $fillable = [
        'client_id',
        'workflow_id',
        'partner_id',
        'product_id',
        'office_branch_id',
        'status',
        'expected_start_date',
        'expected_win_date',
        'comment',
        'added_by',
        'edited_by',
    ];

    /**
     * Cast date columns to Carbon date objects automatically.
     */
    protected $casts = [
        'expected_start_date' => 'date',
        'expected_win_date' => 'date',
    ];

    // -------------------------------------------------------
    // Relationships
    // -------------------------------------------------------

    /**
     * An InterestedService belongs to a Client.
     * Uses 'client_id' as the FK and 'client_id' as the PK on clients table.
     */
    public function client()
    {
        return $this->belongsTo(Client::class, 'client_id', 'client_id');
    }

    /**
     * An InterestedService belongs to a Workflow.
     */
    public function workflow()
    {
        return $this->belongsTo(Workflow::class, 'workflow_id', 'workflow_id');
    }

    /**
     * An InterestedService belongs to a Partner.
     */
    public function partner()
    {
        return $this->belongsTo(Partner::class, 'partner_id', 'partner_id');
    }

    /**
     * An InterestedService belongs to a Product.
     */
    public function product()
    {
        return $this->belongsTo(Product::class, 'product_id', 'product_id');
    }

    /**
     * An InterestedService belongs to an Office Branch.
     */
    public function officeBranch()
    {
        return $this->belongsTo(OfficeBranch::class, 'office_branch_id', 'office_branch_id');
    }

    /**
     * An InterestedService is added by a User.
     */
    public function addedBy()
    {
        return $this->belongsTo(User::class, 'added_by', 'id');
    }

    /**
     * An InterestedService is edited by a User.
     */
    public function editedBy()
    {
        return $this->belongsTo(User::class, 'edited_by', 'id');
    }
}
