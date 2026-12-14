<?php

namespace Database\Factories;

use App\Models\Program;
use App\Models\Student;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class StudentFactory extends Factory
{
    protected $model = Student::class;

    public function definition(): array
    {
        $firstName = $this->faker->randomElement([
            'Maria', 'Juan', 'Alyssa', 'Miguel', 'Rhea',
            'Christian', 'Patricia', 'Daniel', 'Andrea', 'Mark',
            'Josefina', 'Ramon', 'Lourdes', 'Eduardo', 'Carmela',
            'Danilo', 'Rosario', 'Ferdinand', 'Maricel', 'Benito',
            'Cristina', 'Alfredo', 'Nenita', 'Ernesto', 'Florencia',
            'Rodrigo', 'Teresita', 'Noel', 'Shiela', 'Jerome',
        ]);

        $middleName = $this->faker->randomElement([
            'Angela', 'Lucia', 'Antonio', 'Estrella', 'Nicolas',
            'Isabel', 'Bernardo', 'Sofia', 'Esperanza', 'Manuel',
            'Corazon', 'Rizalino', 'Felicidad', 'Agapito', 'Salome',
            'Victorino', 'Milagros', 'Porfirio', 'Remedios', 'Silverio',
        ]);

        $lastName = $this->faker->randomElement([
            'Santos', 'Dela Cruz', 'Reyes', 'Ramos', 'Bautista',
            'Villanueva', 'Navarro', 'Castro', 'Tan', 'Salazar',
            'Mendoza', 'Garcia', 'Torres', 'Flores', 'Gonzales',
            'Aquino', 'Peralta', 'Abellana', 'Buenaventura', 'Macapagal',
            'Tolentino', 'Enriquez', 'Macaraeg', 'Dizon', 'Lacson',
        ]);

        $emailBase  = strtolower(str_replace(' ', '.', "$firstName $lastName"));
        $emailSuffix = $this->faker->unique()->numerify('####');
        $emailDomain = $this->faker->randomElement(['gmail.com', 'yahoo.com', 'student.edu.ph']);

        $user = User::factory()->create([
            'role'   => 'STUDENT',
            'status' => 'ACTIVE',
            'name'   => "$firstName $lastName",
            'email'  => "{$emailBase}{$emailSuffix}@{$emailDomain}",
        ]);

        return [
            'user_id' => $user->id,
            'student_number' => 'S-' . $this->faker->unique()->numerify('#######'),
            'first_name' => $firstName,
            'middle_name' => $middleName,
            'last_name' => $lastName,
            'suffix' => null,
            'birth_date' => $this->faker->dateTimeBetween('-26 years', '-18 years')->format('Y-m-d'),
            'email' => $user->email,
            'contact_number' => '0' . $this->faker->randomElement(['91', '92', '93', '94', '95', '96', '97', '98', '99']) . $this->faker->numerify('########'),
            'address' => $this->faker->randomElement([
                '123 Bonifacio Street, Quezon City, Metro Manila',
                '45 Rizal Avenue, Davao City, Davao del Sur',
                '78 Mabini Road, Cebu City, Cebu',
                '12 Kalayaan Street, Baguio City, Benguet',
                '34 Magsaysay Blvd, General Santos City, South Cotabato',
                '89 Burgos Street, Iloilo City, Iloilo',
                '56 Legaspi Street, Cagayan de Oro City, Misamis Oriental',
                '101 Tandang Sora Ave, Caloocan City, Metro Manila',
                '23 Session Road, Baguio City, Benguet',
                '67 Osmeña Blvd, Cebu City, Cebu',
                '15 Quirino Avenue, Manila, Metro Manila',
                '42 National Highway, Tacloban City, Leyte',
            ]),
            'program_id' => Program::factory(),
            'year_level' => $this->faker->randomElement(['1', '2', '3', '4', '5']),
            'status' => 'ACTIVE',
        ];
    }
}
