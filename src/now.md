---
title: Waar ik nu mee bezig ben
description: "Waar Tim Oerlemans nu mee bezig is: werk, lezen, kijken en schaken."
lastUpdated: 2026-12-07
---
<p class="updated">Bijgewerkt op {{ lastUpdated | formatDate(lang, 'long') }}</p>
<p class="draft">Concept. Hier komt Tims eigen tekst: wat er nu speelt op het werk, thuis en daarbuiten. Het idee komt van nownownow.com.</p>

## Lezen

{% if readwise.length -%}
<ul>
{%- for book in readwise.slice(0, 5) %}
<li>{% if book.url %}<a href="{{ book.url }}"><em>{{ book.title }}</em></a>{% else %}<em>{{ book.title }}</em>{% endif %}{% if book.author %}, {{ book.author }}{% endif %}</li>
{%- endfor %}
</ul>
{%- else -%}
<p>De boekenlijst kon even niet worden opgehaald.</p>
{%- endif %}

## Kijken

{% if letterboxd.length -%}
<ol class="posts">
{%- for film in letterboxd.slice(0, 5) %}
<li><a href="{{ film.url }}"><em>{{ film.title }}</em>{% if film.year %} ({{ film.year }}){% endif %}</a>{% if film.rating %}<span class="meta">{{ film.rating | stars(lang) | safe }}</span>{% endif %}</li>
{%- endfor %}
</ol>
{%- else -%}
<p>De filmlijst kon even niet worden opgehaald. Ze staan op <a href="https://letterboxd.com/timoerlemans/">Letterboxd</a>.</p>
{%- endif %}

## Schaken

Bijna elke dag, vooral daily-partijen. [Speel een potje tegen me op chess.com](https://www.chess.com/member/Blauwdruq).
