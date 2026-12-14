<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    protected static ?string $password;

    public function definition(): array
    {
        $name = $this->faker->randomElement([
            'Maria Santos',       'Juan Dela Cruz',    'Alyssa Ramos',
            'Miguel Bautista',    'Rhea Villanueva',   'Christian Reyes',
            'Patricia Gomez',     'Daniel Navarro',    'Andrea Tan',
            'Mark Salazar',       'Josefina Mendoza',  'Ramon Garcia',
            'Lourdes Torres',     'Eduardo Flores',    'Carmela Gonzales',
            'Danilo Aquino',      'Rosario Peralta',   'Ferdinand Abellana',
            'Maricel Tolentino',  'Benito Enriquez',   'Cristina Macaraeg',
            'Alfredo Dizon',      'Nenita Lacson',     'Ernesto Buenaventura',
            'Florencia Macapagal','Rodrigo Castro',    'Teresita Reyes',
        ]);

        $emailLocal = strtolower(str_replace(' ', '.', $name));

        return [
            'name' => $name,
            'email' => $emailLocal . '@' . $this->faker->randomElement(['gmail.com', 'yahoo.com', 'up.edu.ph', 'student.edu.ph']),
            'password' => static::$password ??= Hash::make('password'),
            'role' => 'STUDENT',
            'status' => 'ACTIVE',
            'remember_token' => Str::random(10),
        ];
    }
}
