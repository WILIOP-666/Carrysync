<?php

use App\Models\Application;
use App\Models\Client;
use App\Models\MasterCategory;
use App\Models\OfficeBranch;
use App\Models\Partner;
use App\Models\PartnerType;
use App\Models\Product;
use App\Models\ProductType;
use App\Models\User;
use App\Models\Workflow;
use Inertia\Testing\AssertableInertia as Assert;

function createApplicationFixture(): array
{
    $user = User::factory()->create();
    $category = MasterCategory::create([
        'category' => 'Education Services',
    ]);
    $partnerType = PartnerType::create([
        'master_category_id' => $category->master_category_id,
        'type' => 'Institution',
        'is_active' => true,
    ]);
    $productType = ProductType::create([
        'master_category_id' => $category->master_category_id,
        'type' => 'Visa',
        'is_active' => true,
    ]);
    $officeBranch = OfficeBranch::create([
        'office_name' => 'Main Office',
        'branch_type' => 'head_office',
        'is_active' => true,
    ]);
    $workflow = Workflow::create([
        'workflow_name' => 'Student Visa',
        'accessible_to' => 'all_offices',
        'is_active' => true,
    ]);
    $partnerA = Partner::create([
        'master_category_id' => $category->master_category_id,
        'partner_type_id' => $partnerType->partner_type_id,
        'partner_name' => 'Depart. of Home Affairs',
    ]);
    $partnerB = Partner::create([
        'master_category_id' => $category->master_category_id,
        'partner_type_id' => $partnerType->partner_type_id,
        'partner_name' => 'University of Melbourne',
    ]);
    $productA = Product::create([
        'name' => 'Student Visa (Subclass 500)',
        'sync' => 'not_synced',
        'partner_id' => $partnerA->partner_id,
        'revenue_type' => 'commision_from_partner',
        'product_type_id' => $productType->product_type_id,
    ]);
    $productB = Product::create([
        'name' => 'Bachelor of Commerce',
        'sync' => 'not_synced',
        'partner_id' => $partnerB->partner_id,
        'revenue_type' => 'commision_from_partner',
        'product_type_id' => $productType->product_type_id,
    ]);
    $client = Client::create([
        'name' => 'Test Client',
        'email' => 'client-' . uniqid() . '@example.com',
        'assignee_id' => $user->id,
        'office_branch_id' => $officeBranch->office_branch_id,
    ]);
    $application = Application::create([
        'application_name' => 'Existing Application',
        'workflow_id' => $workflow->workflow_id,
        'partner_id' => $partnerA->partner_id,
        'product_id' => $productA->product_id,
        'client_id' => $client->client_id,
        'status' => 'in_progress',
        'started_date' => now()->toDateString(),
    ]);

    return compact(
        'user',
        'workflow',
        'partnerA',
        'partnerB',
        'productA',
        'productB',
        'client',
        'application',
    );
}

test('client detail exposes product partner ids for application forms', function () {
    $fixture = createApplicationFixture();

    $this->withoutVite();

    $this->actingAs($fixture['user'])
        ->get(route('clients.show', $fixture['client']->client_id))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('clients/detail')
            ->where('products.0.id', $fixture['productA']->product_id)
            ->where('products.0.partner_id', $fixture['partnerA']->partner_id)
        );
});

test('client application store enforces product partner consistency', function () {
    $fixture = createApplicationFixture();

    $invalidResponse = $this->actingAs($fixture['user'])
        ->post(route('client-applications.store'), [
            'workflow_id' => $fixture['workflow']->workflow_id,
            'partner_id' => $fixture['partnerB']->partner_id,
            'product_id' => $fixture['productA']->product_id,
            'client_id' => $fixture['client']->client_id,
            'status' => 'in_progress',
            'started_date' => now()->toDateString(),
        ]);

    $invalidResponse->assertSessionHasErrors(['product_id']);

    $validResponse = $this->actingAs($fixture['user'])
        ->post(route('client-applications.store'), [
            'workflow_id' => $fixture['workflow']->workflow_id,
            'partner_id' => $fixture['partnerB']->partner_id,
            'product_id' => $fixture['productB']->product_id,
            'client_id' => $fixture['client']->client_id,
            'status' => 'in_progress',
            'started_date' => now()->toDateString(),
        ]);

    $validResponse->assertRedirect(
        route('clients.show', $fixture['client']->client_id) . '?tab=Applications'
    );

    $this->assertDatabaseHas('applications', [
        'client_id' => $fixture['client']->client_id,
        'partner_id' => $fixture['partnerB']->partner_id,
        'product_id' => $fixture['productB']->product_id,
    ]);
});

test('client application update enforces product partner consistency', function () {
    $fixture = createApplicationFixture();

    $invalidResponse = $this->actingAs($fixture['user'])
        ->put(route('client-applications.update', $fixture['application']->application_id), [
            'workflow_id' => $fixture['workflow']->workflow_id,
            'partner_id' => $fixture['partnerB']->partner_id,
            'product_id' => $fixture['productA']->product_id,
            'status' => 'in_progress',
            'started_date' => now()->toDateString(),
        ]);

    $invalidResponse->assertSessionHasErrors(['product_id']);

    $validResponse = $this->actingAs($fixture['user'])
        ->put(route('client-applications.update', $fixture['application']->application_id), [
            'workflow_id' => $fixture['workflow']->workflow_id,
            'partner_id' => $fixture['partnerB']->partner_id,
            'product_id' => $fixture['productB']->product_id,
            'status' => 'in_progress',
            'started_date' => now()->toDateString(),
        ]);

    $validResponse->assertRedirect(
        route('clients.show', $fixture['client']->client_id) . '?tab=Applications'
    );

    $this->assertDatabaseHas('applications', [
        'application_id' => $fixture['application']->application_id,
        'partner_id' => $fixture['partnerB']->partner_id,
        'product_id' => $fixture['productB']->product_id,
    ]);
});

test('applications store enforces product partner consistency', function () {
    $fixture = createApplicationFixture();

    $invalidResponse = $this->actingAs($fixture['user'])
        ->post(route('applications.store'), [
            'application_name' => 'Student Visa Application',
            'workflow_id' => $fixture['workflow']->workflow_id,
            'partner_id' => $fixture['partnerB']->partner_id,
            'product_id' => $fixture['productA']->product_id,
            'client_id' => $fixture['client']->client_id,
            'status' => 'in_progress',
            'started_date' => now()->toDateString(),
        ]);

    $invalidResponse->assertSessionHasErrors(['product_id']);

    $validResponse = $this->actingAs($fixture['user'])
        ->post(route('applications.store'), [
            'application_name' => 'Student Visa Application',
            'workflow_id' => $fixture['workflow']->workflow_id,
            'partner_id' => $fixture['partnerB']->partner_id,
            'product_id' => $fixture['productB']->product_id,
            'client_id' => $fixture['client']->client_id,
            'status' => 'in_progress',
            'started_date' => now()->toDateString(),
        ]);

    $validResponse->assertRedirect(route('clients.show', $fixture['client']->client_id));

    $this->assertDatabaseHas('applications', [
        'client_id' => $fixture['client']->client_id,
        'application_name' => 'Student Visa Application',
        'partner_id' => $fixture['partnerB']->partner_id,
        'product_id' => $fixture['productB']->product_id,
    ]);
});

test('applications update enforces product partner consistency', function () {
    $fixture = createApplicationFixture();

    $invalidResponse = $this->actingAs($fixture['user'])
        ->put(route('applications.update', $fixture['application']->application_id), [
            'application_name' => 'Updated Application',
            'workflow_id' => $fixture['workflow']->workflow_id,
            'partner_id' => $fixture['partnerB']->partner_id,
            'product_id' => $fixture['productA']->product_id,
            'status' => 'in_progress',
            'started_date' => now()->toDateString(),
        ]);

    $invalidResponse->assertSessionHasErrors(['product_id']);

    $validResponse = $this->actingAs($fixture['user'])
        ->put(route('applications.update', $fixture['application']->application_id), [
            'application_name' => 'Updated Application',
            'workflow_id' => $fixture['workflow']->workflow_id,
            'partner_id' => $fixture['partnerB']->partner_id,
            'product_id' => $fixture['productB']->product_id,
            'status' => 'in_progress',
            'started_date' => now()->toDateString(),
        ]);

    $validResponse->assertRedirect(route('clients.show', $fixture['client']->client_id));

    $this->assertDatabaseHas('applications', [
        'application_id' => $fixture['application']->application_id,
        'application_name' => 'Updated Application',
        'partner_id' => $fixture['partnerB']->partner_id,
        'product_id' => $fixture['productB']->product_id,
    ]);
});
