# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a baseball player statistics application built as an interview technical exercise. The application displays player data from the baseball API, allows sorting by stats, generates LLM descriptions for players, and supports editing player data.

**Time constraint**: 1-2 hours development time (use AI to accelerate)

**Demo requirements**: Working app demo + code walkthrough

## Tech Stack Requirements

- **Frontend**: React / Angular / Vue (choose one)
- **Backend**: JavaScript / Python / C# / Golang / PHP (choose one)
- **Database**: Postgres / MySQL / SQL Server / MongoDB (choose one)
- **API Source**: https://api.hirefraction.com/api/test/baseball

## Core Features

1. **Player List**: Display all players with their stats from the API
2. **Sorting**: Order players by hits or home runs (HRs)
3. **Player Details**: Click on a player to view LLM-generated description
4. **Edit Functionality**: Edit button to modify player data

## Architecture Considerations

- Store player data from the API in the database
- Generate player descriptions using an LLM (consider caching to avoid regenerating)
- Handle player data updates and persist to database
- The database serves as the source of truth after initial API sync

## Project Constitution

**IMPORTANT**: Review `.specify/memory/constitution.md` for project principles and constraints. Key highlights:

- **Time-boxed**: 1-2 hour development window
- **Tech stack fixed**: Vue + Express + MongoDB
- **Feature priority**: Working demo over polish
- **LLM caching**: Pre-generate descriptions for smooth demo
- **Code clarity**: Structure for interview walkthrough
