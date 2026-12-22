import { makeRouteHandler } from "@keystatic/next/route-handler";
import config, { modeGithub } from "../../../../../keystatic.config";

/*
 * Connexion GitHub et enregistrement des modifications de l'espace administrateur.
 * Sécurité : en ligne, tant que l'application GitHub n'est pas configurée,
 * ou s'il manque ses secrets (aperçus), cette route est fermée (404) pour qu'aucune écriture ne soit possible.
 */
const ferme = () => new Response("Introuvable", { status: 404 });
// En mode GitHub, il faut aussi les secrets serveur (absents des aperçus Vercel : la route y reste fermée)
const secretsPresents = Boolean(process.env.KEYSTATIC_GITHUB_CLIENT_SECRET && process.env.KEYSTATIC_SECRET);
const actif = modeGithub ? secretsPresents : process.env.NODE_ENV !== "production";

const gestionnaires = actif ? makeRouteHandler({ config }) : { GET: ferme, POST: ferme };

export const GET = gestionnaires.GET;
export const POST = gestionnaires.POST;
