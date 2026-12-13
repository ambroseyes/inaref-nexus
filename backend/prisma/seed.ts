// Client partagé : Prisma 7 exige un driver adapter, configuré une seule fois dans src/lib/prisma.ts.
import { prisma } from '../src/lib/prisma';
import { seedRefusal } from '../src/lib/seedGuard';

// Données réelles reprises de l'ancien site https://centre.inaref.com (nos-services/, nos-therapeutes/).
// Les pages détail de services n'ont pas de description rédigée sur le site source — laissée
// vide plutôt que d'inventer du contenu. Les photos pointent directement vers les fichiers
// déjà hébergés sur l'ancien site (pas de réhébergement local pour l'instant).

const SERVICES = [
  // Médecine Générale
  { name: 'Consultations externes', slug: 'consultations-externes', department: 'Médecine Générale' },
  { name: 'Soins infirmiers', slug: 'soins-infirmiers', department: 'Médecine Générale' },
  { name: 'Soins ambulatoires', slug: 'soins-ambulatoires', department: 'Médecine Générale' },
  // Neurologie Adulte
  { name: 'Consultation', slug: 'consultation-neurologie-adulte', department: 'Neurologie Adulte' },
  { name: 'Neuromodulation', slug: 'neuromodulation', department: 'Neurologie Adulte' },
  { name: 'Échographie vasculaire', slug: 'echographie-vasculaires', department: 'Neurologie Adulte' },
  { name: 'Neurophysiologie', slug: 'neurophysiologie', department: 'Neurologie Adulte' },
  { name: 'Diététique et neuronutrition', slug: 'dietetique-et-neuronutrition', department: 'Neurologie Adulte' },
  // Neurologie Pédiatrique
  { name: 'Consultation', slug: 'consultation-neurologie-pediatrique', department: 'Neurologie Pédiatrique' },
  { name: "Unité d'EEG", slug: 'unite-deeg', department: 'Neurologie Pédiatrique' },
  // Rééducation Adulte et Médecine Gériatrique
  { name: 'Kinésithérapie adulte et gériatrique', slug: 'kinesitherapie-adulte-et-geriatrique', department: 'Rééducation Adulte et Médecine Gériatrique' },
  { name: 'Massothérapie', slug: 'massotherapie', department: 'Rééducation Adulte et Médecine Gériatrique' },
  { name: 'Ergothérapie', slug: 'ergotherapie-adulte', department: 'Rééducation Adulte et Médecine Gériatrique' },
  { name: 'Mémoire et cognition', slug: 'memoire-et-cognition', department: 'Rééducation Adulte et Médecine Gériatrique' },
  // Rééducation Pédiatrique
  { name: 'Kinésithérapie pédiatrique', slug: 'kinesitherapie-pediatrique', department: 'Rééducation Pédiatrique' },
  { name: 'Ergothérapie', slug: 'ergotherapie-pediatrique', department: 'Rééducation Pédiatrique' },
  { name: 'Psychomotricité', slug: 'psychomotricite', department: 'Rééducation Pédiatrique' },
  { name: 'Orthophonie', slug: 'orthophonie', department: 'Rééducation Pédiatrique' },
  // Rééducation Ostéoarticulaire
  { name: 'Kinésithérapie adulte', slug: 'kinesitherapie-adulte', department: 'Rééducation Ostéoarticulaire' },
  { name: 'Mécanothérapie', slug: 'mecanotherapie', department: 'Rééducation Ostéoarticulaire' },
];

const PHOTO_BASE = 'https://centre.inaref.com/wp-content/uploads/2022/12/';

const THERAPISTS = [
  { fullName: 'Michael Temgoua', title: 'Dr.', specialty: 'Neurologue', department: 'Neurologie Adulte', photo: 'WhatsApp-Image-2022-11-04-at-09.38.22.jpeg' },
  { fullName: 'Sinforian Kambou', title: 'Dr.', specialty: 'MPR fellow', department: 'Rééducation Adulte et Médecine Gériatrique', photo: 'WhatsApp-Image-2022-11-04-at-08.58.46.jpeg' },
  { fullName: 'Sami Mireille Sandra', title: 'Dr.', specialty: 'Chef de service rééducation pédiatrique', department: 'Rééducation Pédiatrique', photo: 'WhatsApp-Image-2022-11-04-at-08.59.41.jpeg' },
  { fullName: 'Npochinto Moumeni Ibrahim', title: 'Dr.', specialty: 'Rééducateur fonctionnel, Gérontologue', department: 'Rééducation Adulte et Médecine Gériatrique', photo: 'WhatsApp-Image-2022-11-04-at-09.00.29-1-768x615-1.jpeg' },
  { fullName: 'Diane Bacam', title: 'Mme', specialty: 'Infirmière-nutritionniste', department: 'Médecine Générale', photo: 'WhatsApp-Image-2022-11-04-at-09.03.01.jpeg' },
  { fullName: 'Cheno Vanessa', title: null, specialty: 'Physiothérapeute', department: 'Rééducation Ostéoarticulaire', photo: 'WhatsApp-Image-2022-11-04-at-09.05.17.jpeg' },
  { fullName: 'Nidelle Djufo', title: null, specialty: 'Physiothérapeute', department: 'Rééducation Pédiatrique', photo: 'WhatsApp-Image-2022-11-04-at-09.07.30.jpeg' },
  { fullName: 'Samantha Ngo Tjomb', title: null, specialty: 'Ergothérapeute', department: 'Rééducation Pédiatrique', photo: 'WhatsApp-Image-2022-11-04-at-09.09.05.jpeg' },
  { fullName: 'Serges Abana', title: null, specialty: 'Psychomotricien', department: 'Rééducation Pédiatrique', photo: 'WhatsApp-Image-2022-11-04-at-09.14.20.jpeg' },
  { fullName: 'Claude Ngassam', title: null, specialty: 'Neurolinguiste', department: 'Rééducation Adulte et Médecine Gériatrique', photo: 'WhatsApp-Image-2022-11-04-at-09.16.02.jpeg' },
  { fullName: 'Danielle Meli', title: null, specialty: 'Orthophoniste', department: 'Rééducation Pédiatrique', photo: 'WhatsApp-Image-2022-11-04-at-09.17.43.jpeg' },
  { fullName: 'Kevine Tchoupteng', title: null, specialty: 'Physiothérapeute', department: 'Rééducation Ostéoarticulaire', photo: 'WhatsApp-Image-2022-11-04-at-09.18.45.jpeg' },
  { fullName: 'Marie Lydiz Moudio', title: null, specialty: 'Physiothérapeute', department: 'Rééducation Ostéoarticulaire', photo: 'WhatsApp-Image-2022-11-04-at-09.20.08.jpeg' },
  { fullName: 'Henryka Tchetcho', title: null, specialty: 'Physiothérapeute', department: 'Rééducation Ostéoarticulaire', photo: 'WhatsApp-Image-2022-11-04-at-09.22.01.jpeg' },
  { fullName: 'Calice Talla', title: null, specialty: 'Psychologue clinicienne, Pédopsychologue', department: 'Rééducation Pédiatrique', photo: 'WhatsApp-Image-2022-11-04-at-09.27.15.jpeg' },
  { fullName: 'Élisabeth Mbazoa', title: null, specialty: 'Infirmière', department: 'Médecine Générale', photo: 'WhatsApp-Image-2022-11-04-at-09.30.31.jpeg' },
  { fullName: 'Albert Sakuyu', title: null, specialty: 'Infirmier, Attaché de recherche clinique', department: 'Médecine Générale', photo: 'WhatsApp-Image-2022-11-04-at-09.31.43.jpeg' },
];

async function main() {
  const refusal = seedRefusal(process.env.NODE_ENV, process.env.ALLOW_PRODUCTION_SEED);
  if (refusal) throw new Error(refusal);

  console.log('Nettoyage des tables...');
  await prisma.therapistService.deleteMany();
  await prisma.therapist.deleteMany();
  await prisma.service.deleteMany();

  console.log('Création des services...');
  const services = [];
  for (const [i, s] of SERVICES.entries()) {
    services.push(await prisma.service.create({ data: { ...s, order: i } }));
  }

  console.log('Création des thérapeutes...');
  const therapists = [];
  for (const [i, t] of THERAPISTS.entries()) {
    therapists.push(
      await prisma.therapist.create({
        data: {
          fullName: t.fullName,
          title: t.title,
          specialty: t.specialty,
          specialtyCategory: t.department,
          department: t.department,
          photoUrl: PHOTO_BASE + t.photo,
          order: i,
        },
      }),
    );
  }

  console.log('Liaison thérapeutes ↔ services (par département, à ajuster ensuite si besoin)...');
  for (const t of therapists) {
    const deptServices = services.filter((s) => s.department === t.department);
    for (const [i, s] of deptServices.entries()) {
      await prisma.therapistService.create({
        data: { therapistId: t.id, serviceId: s.id, isPrimary: i === 0, status: 'confirme' },
      });
    }
  }

  console.log(`Seed terminé : ${services.length} services, ${therapists.length} thérapeutes.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
