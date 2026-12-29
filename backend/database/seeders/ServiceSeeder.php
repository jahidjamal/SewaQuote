<?php

namespace Database\Seeders;

use App\Models\ServiceCategory;
use Illuminate\Database\Seeder;

class ServiceSeeder extends Seeder
{
    public function run(): void
    {
        $yesNo = ['Yes', 'No', 'Not sure'];

        // Category => [description, [service => [[question, type, options], ...]]]
        $categories = [
            'Plumbing' => ['Leaks, taps, pipes, tanks', [
                'Pipe leak' => [
                    ['Where is the leak?', 'choice', ['Kitchen', 'Bathroom', 'Outside', 'Other']],
                    ['How bad is the leak?', 'choice', ['Dripping', 'Steady flow', 'Heavy flow']],
                    ['Is the pipe visible?', 'choice', $yesNo],
                ],
                'Tap repair' => [
                    ['What is wrong with the tap?', 'choice', ['Leaking', 'No water', 'Broken handle', 'Other']],
                    ['How many taps?', 'number', null],
                ],
            ]],
            'Electrical' => ['Wiring, lights, switches', [
                'Light fixture repair' => [
                    ['What type of fixture?', 'choice', ['Bulb holder', 'Tube light', 'Ceiling light', 'Chandelier', 'Other']],
                    ['How many fixtures?', 'number', null],
                    ['Is the wiring visible or accessible?', 'choice', $yesNo],
                    ['Do you already have the replacement part?', 'choice', ['Yes', 'No']],
                ],
                'Ceiling fan installation' => [
                    ['What type of fan?', 'choice', ['Standard', 'With light', 'Other']],
                    ['What type of ceiling?', 'choice', ['Concrete', 'Wood', 'False ceiling', 'Not sure']],
                    ['Does the wiring already exist?', 'choice', $yesNo],
                ],
            ]],
            'Appliance Repair' => ['Fridge, washing machine', [
                'Fridge repair' => [
                    ['What is the problem?', 'choice', ['Not cooling', 'Leaking water', 'Making noise', 'Not turning on', 'Other']],
                    ['Brand and model', 'text', null, false],
                ],
                'Washing machine repair' => [
                    ['What is the problem?', 'choice', ['Not spinning', 'Leaking water', 'Making noise', 'Not turning on', 'Other']],
                    ['Brand and model', 'text', null, false],
                ],
            ]],
            'Carpentry' => ['Doors, furniture, fittings', [
                'Door repair' => [
                    ['What is wrong with the door?', 'choice', ['Does not close', 'Broken lock or handle', 'Damaged wood', 'Other']],
                    ['How many doors?', 'number', null],
                ],
                'Furniture repair' => [
                    ['What needs repair?', 'choice', ['Bed', 'Table or chair', 'Cupboard', 'Other']],
                    ['How many items?', 'number', null],
                ],
            ]],
            'Painting' => ['Interior and exterior walls', [
                'Interior wall' => [
                    ['How many rooms?', 'number', null],
                    ['Do the walls have damp or cracks?', 'choice', $yesNo],
                    ['Do you already have the paint?', 'choice', ['Yes', 'No']],
                ],
                'Exterior wall' => [
                    ['How many floors does the building have?', 'number', null],
                    ['Do the walls have damp or cracks?', 'choice', $yesNo],
                ],
            ]],
        ];

        // firstOrCreate means running this twice does not make copies
        foreach ($categories as $categoryName => [$description, $services]) {
            $category = ServiceCategory::firstOrCreate(['name' => $categoryName], ['description' => $description]);

            foreach ($services as $serviceName => $questions) {
                $service = $category->services()->firstOrCreate(['name' => $serviceName]);

                foreach ($questions as $question) {
                    $service->questions()->firstOrCreate(
                        ['question' => $question[0]],
                        ['type' => $question[1], 'options' => $question[2], 'required' => $question[3] ?? true],
                    );
                }
            }
        }
    }
}
