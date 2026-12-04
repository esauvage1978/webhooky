const o={php:(e,t)=>`<?php
// Route webhook — corps brut obligatoire
$raw = file_get_contents('php://input');
$received = $_SERVER['HTTP_${e.replace(/-/g,"_").toUpperCase()}'] ?? '';
$expected = hash_hmac('sha256', $raw, getenv('${t}') ?: '');
if ($received === '' || !hash_equals($expected, $received)) {
    http_response_code(401);
    exit('Invalid signature');
}
$data = json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
// Traiter $data…`,node:(e,t)=>`import express from 'express';
import crypto from 'node:crypto';

const app = express();
app.post('/webhook', express.raw({ type: '*/*' }), (req, res) => {
  const secret = process.env.${t};
  const received = req.get('${e}') ?? '';
  const expected = crypto.createHmac('sha256', secret).update(req.body).digest('hex');
  const ok =
    received.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(received), Buffer.from(expected));
  if (!ok) return res.status(401).send('Invalid signature');
  const data = JSON.parse(req.body.toString('utf8'));
  // Traiter data…
  res.sendStatus(200);
});`,next:(e,t)=>`// app/api/webhook/route.ts
import crypto from 'node:crypto';

export async function POST(request: Request) {
  const secret = process.env.${t};
  if (!secret) return new Response('Missing secret', { status: 500 });
  const raw = await request.text();
  const received = request.headers.get('${e.toLowerCase()}') ?? '';
  const expected = crypto.createHmac('sha256', secret).update(raw, 'utf8').digest('hex');
  const valid =
    received.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(received), Buffer.from(expected));
  if (!valid) return new Response('Invalid signature', { status: 401 });
  const data = JSON.parse(raw);
  // Traiter data…
  return new Response('ok');
}`,fastapi:(e,t)=>`import hmac
import hashlib
import os
from fastapi import FastAPI, Request, HTTPException

app = FastAPI()

@app.post("/webhook")
async def webhook(request: Request):
    raw = await request.body()
    received = request.headers.get("${e}", "")
    secret = os.environ["${t}"].encode()
    expected = hmac.new(secret, raw, hashlib.sha256).hexdigest()
    if not received or not hmac.compare_digest(received, expected):
        raise HTTPException(status_code=401, detail="Invalid signature")
    data = await request.json()
    # Traiter data…
    return {"ok": True}`,flask:(e,t)=>`import hmac
import hashlib
import os
from flask import Flask, request, abort

app = Flask(__name__)

@app.post("/webhook")
def webhook():
    raw = request.get_data()
    received = request.headers.get("${e}", "")
    secret = os.environ["${t}"].encode()
    expected = hmac.new(secret, raw, hashlib.sha256).hexdigest()
    if not received or not hmac.compare_digest(received, expected):
        abort(401)
    data = request.get_json()
    # Traiter data…
    return "", 200`,symfony:(e,t)=>`// src/Controller/WebhookController.php
use Symfony\\Component\\HttpFoundation\\Request;
use Symfony\\Component\\HttpFoundation\\Response;
use Symfony\\Component\\Routing\\Attribute\\Route;

#[Route('/webhook', methods: ['POST'])]
public function ingest(Request $request): Response
{
    $raw = $request->getContent();
    $received = $request->headers->get('${e}', '');
    $secret = $_ENV['${t}'] ?? '';
    $expected = hash_hmac('sha256', $raw, $secret);
    if ($received === '' || !hash_equals($expected, $received)) {
        return new Response('Invalid signature', 401);
    }
    $data = json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
    // Traiter $data…
    return new Response('ok');
}`},r=document.getElementById("wh-lang"),a=document.getElementById("wh-header"),n=document.getElementById("wh-env"),c=document.getElementById("wh-code");function s(){const e=r.value,t=o[e]??o.php;c.value=t(a.value.trim()||"X-Signature-SHA256",n.value.trim()||"WEBHOOK_SECRET")}[r,a,n].forEach(e=>e.addEventListener("input",s));r.addEventListener("change",s);document.getElementById("wh-copy-code")?.addEventListener("click",async()=>{await navigator.clipboard.writeText(c.value)});s();
