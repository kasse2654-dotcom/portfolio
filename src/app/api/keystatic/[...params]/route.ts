import { makeRouteHandler } from "@keystatic/next/route-handler";
import config, { modeGithub } from "../../../../../keystatic.config";

/*
 * Connexion GitHub et enregistrement des modifications de l'espace administrateur.
 * Sécurité : en ligne, tant que l'application GitHub n'est pas configurée,
 * cette route est fermée (404) pour qu'aucune écriture ne soit possible.
 */
const ferme = () => new Response("Introuvable", { status: 404 });
const actif = modeGithub || process.env.NODE_ENV !== "production";

const gestionnaires = actif ? makeRouteHandler({ config }) : { GET: ferme, POST: ferme };

export const GET = gestionnaires.GET;
export const POST = gestionnaires.POST;
