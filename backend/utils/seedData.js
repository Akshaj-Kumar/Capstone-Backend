const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config({ path: __dirname + '/../.env' });

const User = require('../models/User');
const Pet = require('../models/Pet');
const Application = require('../models/Application');
const Favourite = require('../models/Favourite');

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pawhome';
    await mongoose.connect(mongoUri);
    console.log(`Connected to MongoDB for seeding at: ${mongoUri}`);

    // Clear existing collections
    await User.deleteMany({});
    await Pet.deleteMany({});
    await Application.deleteMany({});
    await Favourite.deleteMany({});
    console.log('Cleared existing database records.');

    // Pre-hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // 1. Create Users (Admin, Shelters, Adopters)
    const users = await User.insertMany([
      {
        name: 'Sarah Connor (Admin)',
        email: 'admin@pawhome.com',
        password: hashedPassword,
        role: 'admin',
        phone: '+1 (555) 019-2831',
        address: '100 Guardian Way, New York, NY'
      },
      {
        name: 'Happy Paws Rescue',
        email: 'shelter@pawhome.com',
        password: hashedPassword,
        role: 'shelter',
        shelterName: 'Happy Paws Rescue & Sanctuary',
        shelterBio: 'Dedicated to rescuing, rehabilitating, and finding loving forever homes for dogs, cats, and small animals since 2015.',
        phone: '+1 (555) 234-5678',
        address: '742 Evergreen Terrace, Springfield, OR'
      },
      {
        name: 'Metro City Animal Haven',
        email: 'cityshelter@pawhome.com',
        password: hashedPassword,
        role: 'shelter',
        shelterName: 'Metro City Animal Care & Adoption',
        shelterBio: 'A community non-profit animal shelter connecting families with loving pets in the metropolitan area.',
        phone: '+1 (555) 345-6789',
        address: '1200 Riverfront Blvd, Austin, TX'
      },
      {
        name: 'Alex Johnson (Adopter)',
        email: 'adopter@pawhome.com',
        password: hashedPassword,
        role: 'adopter',
        phone: '+1 (555) 876-5432',
        address: '456 Elm Street, Seattle, WA'
      },
      {
        name: 'Emily Davis',
        email: 'emily@example.com',
        password: hashedPassword,
        role: 'adopter',
        phone: '+1 (555) 987-6543',
        address: '789 Oak Avenue, Denver, CO'
      }
    ]);

    const adminUser = users[0];
    const shelter1 = users[1];
    const shelter2 = users[2];
    const adopter1 = users[3];
    const adopter2 = users[4];

    console.log('Seeded users successfully.');

    // 2. Create Pets
    const petsData = [
      {
        name: 'Bella',
        species: 'dog',
        breed: 'Golden Retriever',
        age: 2,
        gender: 'female',
        size: 'large',
        vaccinationStatus: 'fully vaccinated',
        photoUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=80',
        description: 'Bella is a joyful, gentle, and eager-to-please Golden Retriever. She gets along great with children and other pets, loves playing fetch in the park, and enjoys evening cuddles.',
        healthNotes: 'Spayed, up to date on all shots, microchipped. Very active and healthy.',
        status: 'available',
        shelter: shelter1._id
      },
      {
        name: 'Milo',
        species: 'cat',
        breed: 'Tabby Domestic Shorthair',
        age: 1.5,
        gender: 'male',
        size: 'medium',
        vaccinationStatus: 'fully vaccinated',
        photoUrl: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=800&q=80',
        description: 'Milo is a curious and playful tabby cat who loves sunny window sills, chasing laser pointers, and purring when scratched behind his ears.',
        healthNotes: 'Neutered, vaccinated, negative for FeLV/FIV.',
        status: 'available',
        shelter: shelter1._id
      },
      {
        name: 'Rocky',
        species: 'dog',
        breed: 'German Shepherd',
        age: 3,
        gender: 'male',
        size: 'large',
        vaccinationStatus: 'fully vaccinated',
        photoUrl: 'https://images.unsplash.com/photo-1589941013453-ec89f33b5455?auto=format&fit=crop&w=800&q=80',
        description: 'Rocky is an intelligent, loyal, and athletic German Shepherd. He knows basic obedience commands and thrives in an active household with a fenced yard.',
        healthNotes: 'Fully vaccinated, neutered, hip evaluation clear.',
        status: 'available',
        shelter: shelter1._id
      },
      {
        name: 'Luna',
        species: 'cat',
        breed: 'Siamese Mix',
        age: 2.5,
        gender: 'female',
        size: 'small',
        vaccinationStatus: 'fully vaccinated',
        photoUrl: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=800&q=80',
        description: 'Luna has mesmerizing blue eyes and a soft, vocal personality. She loves engaging conversations and curling up under warm blankets.',
        healthNotes: 'Spayed, rabies and FVRCP up to date.',
        status: 'pending',
        shelter: shelter1._id
      },
      {
        name: 'Barnaby',
        species: 'rabbit',
        breed: 'Holland Lop',
        age: 1,
        gender: 'male',
        size: 'small',
        vaccinationStatus: 'fully vaccinated',
        photoUrl: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=800&q=80',
        description: 'Barnaby is an adorable Holland Lop bunny with floppy ears and a gentle disposition. He loves munching fresh timothy hay, cilantro treats, and exploring carpeted rooms.',
        healthNotes: 'Litter box trained, neutered, clear vet checkup.',
        status: 'available',
        shelter: shelter1._id
      },
      {
        name: 'Pip & Squeak',
        species: 'bird',
        breed: 'Parakeet (Budgerigar)',
        age: 1,
        gender: 'female',
        size: 'small',
        vaccinationStatus: 'not vaccinated',
        photoUrl: 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=800&q=80',
        description: 'A cheerful pair of singing parakeets who love chirping along to acoustic music and interacting with hand treats.',
        healthNotes: 'Avian vet health certificate provided.',
        status: 'available',
        shelter: shelter2._id
      },
      {
        name: 'Daisy',
        species: 'dog',
        breed: 'Beagle',
        age: 4,
        gender: 'female',
        size: 'medium',
        vaccinationStatus: 'fully vaccinated',
        photoUrl: 'https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?auto=format&fit=crop&w=800&q=80',
        description: 'Daisy is a sweet-natured Beagle with a heart of gold and a keen sense of smell. She loves long neighborhood sniff-walks and is friendly with everyone she meets.',
        healthNotes: 'Microchipped, spayed, up to date on heartworm prevention.',
        status: 'adopted',
        shelter: shelter1._id
      },
      {
        name: 'Charlie',
        species: 'dog',
        breed: 'Labrador Retriever',
        age: 1,
        gender: 'male',
        size: 'large',
        vaccinationStatus: 'fully vaccinated',
        photoUrl: 'https://images.unsplash.com/photo-1579202673506-ca3ce28943ef?auto=format&fit=crop&w=800&q=80',
        description: 'Charlie is an energetic, water-loving yellow Lab pup. He is eager to learn, food-motivated, and would make an incredible hiking companion.',
        healthNotes: 'Up to date with puppy vaccines, neutered.',
        status: 'adopted',
        shelter: shelter1._id
      },
      {
        name: 'Ollie',
        species: 'cat',
        breed: 'British Shorthair',
        age: 3,
        gender: 'male',
        size: 'medium',
        vaccinationStatus: 'fully vaccinated',
        photoUrl: 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=800&q=80',
        description: 'Ollie is a calm, plush, and dignified British Shorthair. He enjoys lounging in quiet rooms, watching birds through windows, and moderate head scratches.',
        healthNotes: 'Fully vaccinated, neutered, regular dental cleanings.',
        status: 'available',
        shelter: shelter2._id
      },
      {
        name: 'Coco',
        species: 'dog',
        breed: 'French Bulldog',
        age: 2,
        gender: 'female',
        size: 'small',
        vaccinationStatus: 'fully vaccinated',
        photoUrl: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=800&q=80',
        description: 'Coco is a charming Frenchie full of character. She loves short walks, lounging on the couch, and snoring peacefully during movie nights.',
        healthNotes: 'Spayed, up to date on all shots, airways checked by vet.',
        status: 'available',
        shelter: shelter2._id
      }
    ];

    const pets = await Pet.insertMany(petsData);
    console.log(`Seeded ${pets.length} pets.`);

    // 3. Create Applications (with historical dates to showcase the Adoptions Per Month aggregation pipeline!)
    const applicationsData = [
      {
        pet: pets[6]._id, // Daisy (adopted)
        adopter: adopter1._id,
        shelter: shelter1._id,
        status: 'approved',
        homeType: 'house',
        hasYard: true,
        hasOtherPets: false,
        reasonForAdoption: 'We have a large fenced backyard and work from home. We wanted a sweet companion dog to share our daily lives with.',
        contactPhone: '+1 (555) 876-5432',
        notesByShelter: 'Home visit completed. Excellent living environment and great pet care experience.',
        decisionDate: new Date('2026-09-15T10:00:00Z'),
        updatedAt: new Date('2026-09-15T10:00:00Z')
      },
      {
        pet: pets[7]._id, // Charlie (adopted)
        adopter: adopter2._id,
        shelter: shelter1._id,
        status: 'approved',
        homeType: 'house',
        hasYard: true,
        hasOtherPets: true,
        otherPetsDetails: 'One 5-year-old friendly golden retriever',
        reasonForAdoption: 'Looking for a playful canine sibling for our dog and an active hiking partner for our family.',
        contactPhone: '+1 (555) 987-6543',
        notesByShelter: 'Adoption finalized. Both dogs met and played wonderfully together.',
        decisionDate: new Date('2026-10-20T14:30:00Z'),
        updatedAt: new Date('2026-10-20T14:30:00Z')
      },
      {
        pet: pets[3]._id, // Luna (pending)
        adopter: adopter1._id,
        shelter: shelter1._id,
        status: 'pending',
        homeType: 'apartment',
        hasYard: false,
        hasOtherPets: false,
        reasonForAdoption: 'I love cats and have a quiet, sunlit apartment with lots of cozy spaces and cat trees ready for Luna.',
        contactPhone: '+1 (555) 876-5432',
        notesByShelter: 'Application currently undergoing review.',
        decisionDate: null
      },
      {
        pet: pets[0]._id, // Bella (available, previous application rejected)
        adopter: adopter2._id,
        shelter: shelter1._id,
        status: 'rejected',
        homeType: 'apartment',
        hasYard: false,
        hasOtherPets: true,
        reasonForAdoption: 'Seeking another large dog.',
        contactPhone: '+1 (555) 987-6543',
        notesByShelter: 'Bella requires a high-energy environment with a dedicated yard.',
        decisionDate: new Date('2026-11-05T09:15:00Z'),
        updatedAt: new Date('2026-11-05T09:15:00Z')
      }
    ];

    const apps = await Application.insertMany(applicationsData);
    console.log(`Seeded ${apps.length} applications.`);

    // 4. Create Favourites for Adopter 1
    await Favourite.insertMany([
      { user: adopter1._id, pet: pets[0]._id }, // Bella
      { user: adopter1._id, pet: pets[1]._id }, // Milo
      { user: adopter1._id, pet: pets[4]._id }  // Barnaby
    ]);
    console.log('Seeded favourites.');

    console.log('\n=========================================');
    console.log('🎉 PawHome Database Seeded Successfully!');
    console.log('=========================================');
    console.log('Demo Credentials:');
    console.log('1. Admin:   admin@pawhome.com    | password123');
    console.log('2. Shelter: shelter@pawhome.com  | password123');
    console.log('3. Adopter: adopter@pawhome.com  | password123');
    console.log('=========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
