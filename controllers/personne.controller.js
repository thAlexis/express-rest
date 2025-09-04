import yup from "../config/yup.config.js";
import personneRepository from "../repositories/personne.repository.js";

const personneSchema = yup.object().shape({
  nom: yup
    .string()
    .required()
    .matches(
      /^[A-Z]{1}.{2,19}$/,
      "Le nom doit commencer par une majuscule et comporter entre 3 et 20 lettres"
    ),
  prenom: yup
    .string()
    .min(
      3,
      (args) =>
        `Le prénom doit contenir au moins ${args.min} caractères, valeur saisie : ${args.value} `
    )
    .max(20),
  age: yup.number().required().positive(),
});

const showAll = async (req, res, next) => {
  const personnes = await personneRepository.findAll();
  return res.status(200).json(personnes);
};

const showOne = async (req, res, next) => {
  const id = req.params.id;
  const personne = await personneRepository.findById(id);
  if (personne) {
    return res.status(200).json(personne);
  }
  return res.sendStatus(404);
};

const add = async (req, res, next) => {
  personneSchema
    .validate(req.body, { abortEarly: false })
    .then(async () => {
      console.log(req.body);
      const pId = await personneRepository.save(req.body);
      console.log(pId);
      if (pId) {
        const personne = await personneRepository.findById(pId);
        return res.status(201).json(personne);
      }
      return res.sendStatus(500);
    })
    .catch(async (err) => {
      console.log(err);
    });
};

// const update = async (req, res, next) => {
//   if (req.body.id == req.params.id) {
//     personneSchema.validate(req.body, { abortEarly: false }).then(async () => {
//       const modifiedPersonne = await personneRepository.update(req.body);
//       if (modifiedPersonne) {
//         return res.status(202).json(modifiedPersonne);
//       } else {
//         return res.sendStatus(404);
//       }
//     });
//   } else {
//     return res.sendStatus(400);
//   }
// };

const update = async (req, res, next) => {
  if (req.params.id != req.body.id) {
    return res.sendStatus(400);
  }
  if (!(await personneRepository.findById(req.params.id))) {
    return res.sendStatus(404);
  }
  personneSchema
    .validate(req.body, { abortEarly: false })
    .then(async () => {
      await personneRepository.update(req.body);
      return res.status(202).json(req.body);
    })
    .catch(async (err) => {
      console.log(err);
      return res.sendStatus(500);
    });
};

const remove = async (req, res, next) => {
  const id = req.params.id;
  const personne = await personneRepository.findById(id);
  if (personne) {
    await personneRepository.deleteById(id);
    return res.sendStatus(204);
  }
  return res.sendStatus(404);
};

export default { showAll, showOne, add, remove, update };
