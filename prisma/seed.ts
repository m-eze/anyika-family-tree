/**
 * Seed script for the UMU-ANYIKA family tree.
 * Data sourced from "ANYIKA FAMILY TREE — 2023 EDITION"
 * by Rev. Fr. Innocent Chibueze Ezeonyeasi.
 *
 * Run with: npx prisma db seed
 */

import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import bcrypt from 'bcryptjs'
import path from 'path'

const adapter = new PrismaBetterSqlite3({
  url: `file:${path.join(process.cwd(), 'prisma', 'dev.db')}`,
})
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const prisma = new PrismaClient({ adapter } as any)

// ─── helpers ──────────────────────────────────────────────────────────────────

type PersonInput = {
  key: string
  lineageCode?: string
  name: string
  aliases?: string
  isDeceased?: boolean
  gender?: 'male' | 'female'
  occupation?: string
  hometown?: string
}

type RelInput = { parentKey: string; childKey: string }
type SpouseInput = { key1: string; key2: string }

const persons: PersonInput[] = []
const parentRels: RelInput[] = []
const spouseRels: SpouseInput[] = []

function p(input: PersonInput) {
  persons.push(input)
}

function parent(parentKey: string, childKey: string) {
  parentRels.push({ parentKey, childKey })
}

function spouse(key1: string, key2: string) {
  spouseRels.push({ key1, key2 })
}

// ─── ROOT ANCESTORS (all deceased) ────────────────────────────────────────────

p({ key: 'urualla',      lineageCode: 'A-1', name: 'Urualla-Mbiagu', isDeceased: true, gender: 'male', hometown: 'Urualla-Mbiagu, Imo State' })
p({ key: 'ezemeazu',     lineageCode: 'A-2', name: 'Ezemeazu',       isDeceased: true, gender: 'male', hometown: 'Urualla-Mbiagu' })
p({ key: 'amaokwu',      lineageCode: 'A-3', name: 'Amaokwu',        isDeceased: true, gender: 'male', hometown: 'Umuezemeazu-Urualla-Mbiagu' })
p({ key: 'umuezenneji',  lineageCode: 'A-4', name: 'Umuezenneji',    isDeceased: true, gender: 'male', hometown: 'Amaokwu-Umuezemeazu-Urualla-Mbiagu' })
p({ key: 'umuezemenaha', lineageCode: 'A-5', name: 'Umuezemenaha',   isDeceased: true, gender: 'male', hometown: 'Umuezenneji-Amaokwu-Umuezemeazu-Urualla-Mbiagu' })
p({ key: 'anyika',       lineageCode: 'A-6', name: 'Anyika',          isDeceased: true, gender: 'male', hometown: 'Urualla-Mbiagu, Imo State' })

parent('urualla', 'ezemeazu')
parent('ezemeazu', 'amaokwu')
parent('amaokwu', 'umuezenneji')
parent('umuezenneji', 'umuezemenaha')
parent('umuezemenaha', 'anyika')

// ─── FA BRANCH: MADUEKE (EZEONYEASI) ─────────────────────────────────────────

p({ key: 'FA', lineageCode: 'FA', name: 'Madueke', aliases: 'Ezeonyeasi, Ezeofo, Otuihegadi', isDeceased: true, gender: 'male', hometown: 'Urualla-Mbiagu' })
parent('anyika', 'FA')

// FA children
p({ key: 'FA-1', lineageCode: 'FA-1', name: 'Eze', isDeceased: true, gender: 'male' })
p({ key: 'FA-1-wife', lineageCode: 'FA-1-s1', name: 'Ahudiya Agnes', isDeceased: true, gender: 'female' })
p({ key: 'FA-2', lineageCode: 'FA-2', name: 'James', isDeceased: true, gender: 'male' })
p({ key: 'FA-3', lineageCode: 'FA-3', name: 'Alfred', isDeceased: true, gender: 'male' })
p({ key: 'FA-4', lineageCode: 'FA-4', name: 'Simon Onyebinamma', isDeceased: true, gender: 'male' })
p({ key: 'FA-5', lineageCode: 'FA-5', name: 'Elizabeth Owaku', isDeceased: true, gender: 'female', hometown: 'Achi, Umuezearo' })
p({ key: 'FA-6', lineageCode: 'FA-6', name: 'Cecilia', isDeceased: true, gender: 'female', hometown: 'Ezeugo, Umuturu' })

parent('FA', 'FA-1')
parent('FA', 'FA-2')
parent('FA', 'FA-3')
parent('FA', 'FA-4')
parent('FA', 'FA-5')
parent('FA', 'FA-6')
spouse('FA-1', 'FA-1-wife')

// FA-5 Elizabeth's children
p({ key: 'FA-5-c1', lineageCode: 'FA-5.1', name: 'Felix', isDeceased: true, gender: 'male' })
p({ key: 'FA-5-c2', lineageCode: 'FA-5.2', name: 'Emmanuel', isDeceased: true, gender: 'male' })
parent('FA-5', 'FA-5-c1')
parent('FA-5', 'FA-5-c2')

// FA-6 Cecilia's children
p({ key: 'FA-6-c1', lineageCode: 'FA-6.1', name: 'Evaristus', isDeceased: false, gender: 'male' })
p({ key: 'FA-6-c2', lineageCode: 'FA-6.2', name: 'Emelda', isDeceased: false, gender: 'female', hometown: 'Ozuakoli' })
parent('FA-6', 'FA-6-c1')
parent('FA-6', 'FA-6-c2')

// ── FA-1: Eze ─────────────────────────────────────────────────────────────────

p({ key: 'FA-1.1', lineageCode: 'FA-1.1', name: 'Ignatius', isDeceased: true, gender: 'male' })
p({ key: 'FA-1.1-wife', lineageCode: 'FA-1.1-s1', name: 'Georgina', gender: 'female' })
p({ key: 'FA-1.2', lineageCode: 'FA-1.2', name: 'Rose Nnedu', gender: 'female', hometown: 'Umuago, Urualla' })
p({ key: 'FA-1.2-husband', lineageCode: 'FA-1.2-s1', name: 'Longinus Nnedu', isDeceased: true, gender: 'male' })
p({ key: 'FA-1.3', lineageCode: 'FA-1.3', name: 'Lawrence', gender: 'male' })
p({ key: 'FA-1.3-wife', lineageCode: 'FA-1.3-s1', name: 'Rose', gender: 'female' })
p({ key: 'FA-1.4', lineageCode: 'FA-1.4', name: 'Eucharia Onyebueke', isDeceased: true, gender: 'female', hometown: 'Uhualla, Osina' })
p({ key: 'FA-1.4-husband', lineageCode: 'FA-1.4-s1', name: 'Augustine Onyebueke', gender: 'male' })
p({ key: 'FA-1.5', lineageCode: 'FA-1.5', name: 'Angelina Uche', gender: 'female', hometown: 'Ozuakoli, Urualla' })
p({ key: 'FA-1.5-husband', lineageCode: 'FA-1.5-s1', name: 'Godwin Uche', gender: 'male' })
p({ key: 'FA-1.6', lineageCode: 'FA-1.6', name: 'John', gender: 'male' })
p({ key: 'FA-1.6-wife', lineageCode: 'FA-1.6-s1', name: 'Gloria', gender: 'female' })

parent('FA-1', 'FA-1.1')
parent('FA-1', 'FA-1.2')
parent('FA-1', 'FA-1.3')
parent('FA-1', 'FA-1.4')
parent('FA-1', 'FA-1.5')
parent('FA-1', 'FA-1.6')
spouse('FA-1.1', 'FA-1.1-wife')
spouse('FA-1.2', 'FA-1.2-husband')
spouse('FA-1.3', 'FA-1.3-wife')
spouse('FA-1.4', 'FA-1.4-husband')
spouse('FA-1.5', 'FA-1.5-husband')
spouse('FA-1.6', 'FA-1.6-wife')

// FA-1.1 Ignatius children (birth order: Uchenna=1, Okechukwu=2, Chinedu=3, Ikechukwu=4, Chibuzor=5, Ugochukwu=6)
p({ key: 'FA-1.1-c1', lineageCode: 'FA-1.1.1', name: 'Uchenna', gender: 'male' })
p({ key: 'FA-1.1.1', lineageCode: 'FA-1.1.2', name: 'Okechukwu', gender: 'male' })
p({ key: 'FA-1.1.1-wife', lineageCode: 'FA-1.1.2-s1', name: 'Chinyere', gender: 'female' })
p({ key: 'FA-1.1-c3', lineageCode: 'FA-1.1.3', name: 'Chinedu', gender: 'male' })
p({ key: 'FA-1.1.2', lineageCode: 'FA-1.1.4', name: 'Ikechukwu', gender: 'male' })
p({ key: 'FA-1.1.2-wife', lineageCode: 'FA-1.1.4-s1', name: 'Chiekwugo', gender: 'female' })
p({ key: 'FA-1.1.3', lineageCode: 'FA-1.1.5', name: 'Chibuzor', gender: 'male' })
p({ key: 'FA-1.1.3-wife', lineageCode: 'FA-1.1.5-s1', name: 'Ogechukwu', gender: 'female' })
p({ key: 'FA-1.1-c6', lineageCode: 'FA-1.1.6', name: 'Ugochukwu', isDeceased: true, gender: 'male' })

parent('FA-1.1', 'FA-1.1-c1')
parent('FA-1.1', 'FA-1.1.1')
parent('FA-1.1', 'FA-1.1-c3')
parent('FA-1.1', 'FA-1.1.2')
parent('FA-1.1', 'FA-1.1.3')
parent('FA-1.1', 'FA-1.1-c6')
spouse('FA-1.1.1', 'FA-1.1.1-wife')
spouse('FA-1.1.2', 'FA-1.1.2-wife')
spouse('FA-1.1.3', 'FA-1.1.3-wife')

// FA-1.1.1/Okechukwu (now FA-1.1.2) children
p({ key: 'FA-1.1.1-c1', lineageCode: 'FA-1.1.2.1', name: 'Kosisochukwu', gender: 'female' })
p({ key: 'FA-1.1.1-c2', lineageCode: 'FA-1.1.2.2', name: 'Ugochukwu', gender: 'male' })
p({ key: 'FA-1.1.1-c3', lineageCode: 'FA-1.1.2.3', name: 'Ifechukwu', gender: 'male' })
parent('FA-1.1.1', 'FA-1.1.1-c1')
parent('FA-1.1.1', 'FA-1.1.1-c2')
parent('FA-1.1.1', 'FA-1.1.1-c3')

// FA-1.1.2/Ikechukwu (now FA-1.1.4) children
p({ key: 'FA-1.1.2-c1', lineageCode: 'FA-1.1.4.1', name: 'Ginikanwa', gender: 'female' })
p({ key: 'FA-1.1.2-c2', lineageCode: 'FA-1.1.4.2', name: 'Golibe', gender: 'male' })
parent('FA-1.1.2', 'FA-1.1.2-c1')
parent('FA-1.1.2', 'FA-1.1.2-c2')

// FA-1.1.3/Chibuzor (now FA-1.1.5) children
p({ key: 'FA-1.1.3-c1', lineageCode: 'FA-1.1.5.1', name: 'Chibuzo', gender: 'male' })
parent('FA-1.1.3', 'FA-1.1.3-c1')

// FA-1.2 Rose Nnedu children
p({ key: 'FA-1.2-c1', lineageCode: 'FA-1.2.1', name: 'Toochi', gender: 'male' })
p({ key: 'FA-1.2-c2', lineageCode: 'FA-1.2.2', name: 'Chika', gender: 'male' })
p({ key: 'FA-1.2-c3', lineageCode: 'FA-1.2.3', name: 'Chinenye', gender: 'female' })
p({ key: 'FA-1.2-c4', lineageCode: 'FA-1.2.4', name: 'Nonso', gender: 'male' })
p({ key: 'FA-1.2-c5', lineageCode: 'FA-1.2.5', name: 'Ogonna', gender: 'female' })
p({ key: 'FA-1.2-c6', lineageCode: 'FA-1.2.6', name: 'Chimezie', gender: 'male' })
parent('FA-1.2', 'FA-1.2-c1')
parent('FA-1.2', 'FA-1.2-c2')
parent('FA-1.2', 'FA-1.2-c3')
parent('FA-1.2', 'FA-1.2-c4')
parent('FA-1.2', 'FA-1.2-c5')
parent('FA-1.2', 'FA-1.2-c6')

// FA-1.3 Lawrence children (birth order: Ekene=1, Ifeoma=2, Chinazo=3, Oluchi=4, Onyinye=5, Toochukwu=6, Ebuka=7)
p({ key: 'FA-1.3.1', lineageCode: 'FA-1.3.1', name: 'Ekene', gender: 'male' })
p({ key: 'FA-1.3.1-wife', lineageCode: 'FA-1.3.1-s1', name: 'Ifenyinwa', gender: 'female' })
p({ key: 'FA-1.3-c2', lineageCode: 'FA-1.3.2', name: 'Ifeoma Obi', gender: 'female', hometown: 'Ezeonyeasi' })
p({ key: 'FA-1.3-c3', lineageCode: 'FA-1.3.3', name: 'Chinazo', isDeceased: true, gender: 'female' })
p({ key: 'FA-1.3-c4', lineageCode: 'FA-1.3.4', name: 'Oluchi Ezeobika', gender: 'female', hometown: 'Ezeonyeasi' })
p({ key: 'FA-1.3-c5', lineageCode: 'FA-1.3.5', name: 'Onyinye Obioma', gender: 'female', hometown: 'Ezeonyeasi' })
p({ key: 'FA-1.3.2', lineageCode: 'FA-1.3.6', name: 'Toochukwu', gender: 'male' })
p({ key: 'FA-1.3.2-wife', lineageCode: 'FA-1.3.6-s1', name: 'Chidera', gender: 'female' })
p({ key: 'FA-1.3-c7', lineageCode: 'FA-1.3.7', name: 'Ebuka', gender: 'male' })

parent('FA-1.3', 'FA-1.3.1')
parent('FA-1.3', 'FA-1.3-c2')
parent('FA-1.3', 'FA-1.3-c3')
parent('FA-1.3', 'FA-1.3-c4')
parent('FA-1.3', 'FA-1.3-c5')
parent('FA-1.3', 'FA-1.3.2')
parent('FA-1.3', 'FA-1.3-c7')
spouse('FA-1.3.1', 'FA-1.3.1-wife')
spouse('FA-1.3.2', 'FA-1.3.2-wife')

// FA-1.3.1 Ekene children
p({ key: 'FA-1.3.1-c1', lineageCode: 'FA-1.3.1.1', name: 'Nmesomachukwu', gender: 'female' })
p({ key: 'FA-1.3.1-c2', lineageCode: 'FA-1.3.1.2', name: 'Netochukwu', gender: 'male' })
p({ key: 'FA-1.3.1-c3', lineageCode: 'FA-1.3.1.3', name: 'Chizoba', gender: 'female' })
parent('FA-1.3.1', 'FA-1.3.1-c1')
parent('FA-1.3.1', 'FA-1.3.1-c2')
parent('FA-1.3.1', 'FA-1.3.1-c3')

// FA-1.4 Eucharia Onyebueke children
p({ key: 'FA-1.4-c1', lineageCode: 'FA-1.4.1', name: 'Ifeanyi', gender: 'male' })
p({ key: 'FA-1.4-c2', lineageCode: 'FA-1.4.2', name: 'Ogochukwu', isDeceased: true, gender: 'male' })
p({ key: 'FA-1.4-c3', lineageCode: 'FA-1.4.3', name: 'Chioma', gender: 'female' })
p({ key: 'FA-1.4-c4', lineageCode: 'FA-1.4.4', name: 'Emeka', gender: 'male' })
p({ key: 'FA-1.4-c5', lineageCode: 'FA-1.4.5', name: 'Uchenna', isDeceased: true, gender: 'male' })
p({ key: 'FA-1.4-c6', lineageCode: 'FA-1.4.6', name: 'Nonso', gender: 'male' })
parent('FA-1.4', 'FA-1.4-c1')
parent('FA-1.4', 'FA-1.4-c2')
parent('FA-1.4', 'FA-1.4-c3')
parent('FA-1.4', 'FA-1.4-c4')
parent('FA-1.4', 'FA-1.4-c5')
parent('FA-1.4', 'FA-1.4-c6')

// FA-1.5 Angelina Uche children
p({ key: 'FA-1.5-c1', lineageCode: 'FA-1.5.1', name: 'Chukwudi', gender: 'male' })
p({ key: 'FA-1.5-c2', lineageCode: 'FA-1.5.2', name: 'Chibuike', isDeceased: true, gender: 'male' })
parent('FA-1.5', 'FA-1.5-c1')
parent('FA-1.5', 'FA-1.5-c2')

// FA-1.6 John children
p({ key: 'FA-1.6-c1', lineageCode: 'FA-1.6.1', name: 'Adaeze', gender: 'female' })
p({ key: 'FA-1.6-c2', lineageCode: 'FA-1.6.2', name: 'Ifechukwu', gender: 'male' })
p({ key: 'FA-1.6-c3', lineageCode: 'FA-1.6.3', name: 'Mmachukwu', gender: 'female' })
p({ key: 'FA-1.6-c4', lineageCode: 'FA-1.6.4', name: 'Ebubechukwu', gender: 'male' })
parent('FA-1.6', 'FA-1.6-c1')
parent('FA-1.6', 'FA-1.6-c2')
parent('FA-1.6', 'FA-1.6-c3')
parent('FA-1.6', 'FA-1.6-c4')

// ── FA-2: James ───────────────────────────────────────────────────────────────

p({ key: 'FA-2-wife1', lineageCode: 'FA-2-s1', name: 'Martina', isDeceased: true, gender: 'female' })
p({ key: 'FA-2-wife2', lineageCode: 'FA-2-s2', name: 'Georgiana', isDeceased: true, gender: 'female' })
spouse('FA-2', 'FA-2-wife1')
spouse('FA-2', 'FA-2-wife2')

p({ key: 'FA-2.1', lineageCode: 'FA-2.1', name: 'Callistus Eziokwu', isDeceased: true, gender: 'male' })
p({ key: 'FA-2.1-wife', lineageCode: 'FA-2.1-s1', name: 'Laeticia', gender: 'female' })
p({ key: 'FA-2.2', lineageCode: 'FA-2.2', name: 'Grace Anaghara', isDeceased: true, gender: 'female', hometown: 'Ozu-Urualla' })
p({ key: 'FA-2.2-husband', lineageCode: 'FA-2.2-s1', name: 'Ferdinand Anaghara', isDeceased: true, gender: 'male', hometown: 'Umuikpa' })
p({ key: 'FA-2.3', lineageCode: 'FA-2.3', name: 'Christiana Ebigbo', isDeceased: true, gender: 'female', hometown: 'Ozuakoli, Urualla' })
p({ key: 'FA-2.3-husband', lineageCode: 'FA-2.3-s1', name: 'Cosmas Ebigbo', isDeceased: true, gender: 'male' })
p({ key: 'FA-2.4', lineageCode: 'FA-2.4', name: 'Michael', gender: 'male' })
p({ key: 'FA-2.4-wife1', lineageCode: 'FA-2.4-s1', name: 'Priscilia', isDeceased: true, gender: 'female' })
p({ key: 'FA-2.4-wife2', lineageCode: 'FA-2.4-s2', name: 'Mercy', gender: 'female' })
p({ key: 'FA-2.4-wife3', lineageCode: 'FA-2.4-s3', name: 'Josephine', gender: 'female' })
p({ key: 'FA-2.5', lineageCode: 'FA-2.5', name: 'Theresa Okosisi', gender: 'female', hometown: 'Umuturu, Urualla' })
p({ key: 'FA-2.5-husband', lineageCode: 'FA-2.5-s1', name: 'Oriaku Douglas Okosisi', gender: 'male', hometown: 'Okorobi-Ezemeazu, Urualla' })
p({ key: 'FA-2.6', lineageCode: 'FA-2.6', name: 'Agnes Anyikwa', isDeceased: true, gender: 'female', hometown: 'Mgbee' })
p({ key: 'FA-2.6-husband', lineageCode: 'FA-2.6-s1', name: 'Casmir Anyikwa', gender: 'male', hometown: 'Mgbee' })
p({ key: 'FA-2.7', lineageCode: 'FA-2.7', name: 'Marcel', isDeceased: true, gender: 'male' })
p({ key: 'FA-2.8', lineageCode: 'FA-2.8', name: 'Simon', gender: 'male' })
p({ key: 'FA-2.8-wife', lineageCode: 'FA-2.8-s1', name: 'Nkechi', gender: 'female' })
p({ key: 'FA-2.9', lineageCode: 'FA-2.9', name: 'Cosmas', gender: 'male' })
p({ key: 'FA-2.9-wife', lineageCode: 'FA-2.9-s1', name: 'Chinwe', gender: 'female' })
p({ key: 'FA-2.10', lineageCode: 'FA-2.10', name: 'Uchechukwu', gender: 'male' })
p({ key: 'FA-2.10-wife1', lineageCode: 'FA-2.10-s1', name: 'Chinyere', gender: 'female' })
p({ key: 'FA-2.10-wife2', lineageCode: 'FA-2.10-s2', name: 'Onyinye', gender: 'female' })
p({ key: 'FA-2.11', lineageCode: 'FA-2.11', name: 'Innocent', gender: 'male', occupation: 'Catholic Priest' })

parent('FA-2', 'FA-2.1')
parent('FA-2', 'FA-2.2')
parent('FA-2', 'FA-2.3')
parent('FA-2', 'FA-2.4')
parent('FA-2', 'FA-2.5')
parent('FA-2', 'FA-2.6')
parent('FA-2', 'FA-2.7')
parent('FA-2', 'FA-2.8')
parent('FA-2', 'FA-2.9')
parent('FA-2', 'FA-2.10')
parent('FA-2', 'FA-2.11')
spouse('FA-2.1', 'FA-2.1-wife')
spouse('FA-2.2', 'FA-2.2-husband')
spouse('FA-2.3', 'FA-2.3-husband')
spouse('FA-2.4', 'FA-2.4-wife1')
spouse('FA-2.4', 'FA-2.4-wife2')
spouse('FA-2.4', 'FA-2.4-wife3')
spouse('FA-2.5', 'FA-2.5-husband')
spouse('FA-2.6', 'FA-2.6-husband')
spouse('FA-2.8', 'FA-2.8-wife')
spouse('FA-2.9', 'FA-2.9-wife')
spouse('FA-2.10', 'FA-2.10-wife1')
spouse('FA-2.10', 'FA-2.10-wife2')

// FA-2.1 Callistus children
p({ key: 'FA-2.1.1', lineageCode: 'FA-2.1.1', name: 'Ejike Callistus', isDeceased: true, gender: 'male' })
p({ key: 'FA-2.1.1-wife', lineageCode: 'FA-2.1.1-s1', name: 'Chinenye', gender: 'female' })
p({ key: 'FA-2.1.2', lineageCode: 'FA-2.1.2', name: 'Chidebere', gender: 'male' })
p({ key: 'FA-2.1.2-wife', lineageCode: 'FA-2.1.2-s1', name: 'Chioma', gender: 'female' })
p({ key: 'FA-2.1.3', lineageCode: 'FA-2.1.3', name: 'Ifeanyi', gender: 'male' })
p({ key: 'FA-2.1.3-wife', lineageCode: 'FA-2.1.3-s1', name: 'Ogechukwu', gender: 'female' })
p({ key: 'FA-2.1-c4', lineageCode: 'FA-2.1.4', name: 'Phyllis Amazu', gender: 'female', hometown: 'Ezeonyeasi' })

parent('FA-2.1', 'FA-2.1.1')
parent('FA-2.1', 'FA-2.1.2')
parent('FA-2.1', 'FA-2.1.3')
parent('FA-2.1', 'FA-2.1-c4')
spouse('FA-2.1.1', 'FA-2.1.1-wife')
spouse('FA-2.1.2', 'FA-2.1.2-wife')
spouse('FA-2.1.3', 'FA-2.1.3-wife')

// FA-2.1.1 Ejike children
p({ key: 'FA-2.1.1-c1', lineageCode: 'FA-2.1.1.1', name: 'Chimamanda', gender: 'female' })
parent('FA-2.1.1', 'FA-2.1.1-c1')

// FA-2.1.2 Chidebere children
p({ key: 'FA-2.1.2-c1', lineageCode: 'FA-2.1.2.1', name: 'Kosisochukwu', gender: 'female' })
p({ key: 'FA-2.1.2-c2', lineageCode: 'FA-2.1.2.2', name: 'Kobimtochukwu', gender: 'male' })
p({ key: 'FA-2.1.2-c3', lineageCode: 'FA-2.1.2.3', name: 'Chioma', gender: 'female' })
parent('FA-2.1.2', 'FA-2.1.2-c1')
parent('FA-2.1.2', 'FA-2.1.2-c2')
parent('FA-2.1.2', 'FA-2.1.2-c3')

// FA-2.2 Grace Anaghara children
p({ key: 'FA-2.2-c1', lineageCode: 'FA-2.2.1', name: 'Obiageri Phina', gender: 'female' })
parent('FA-2.2', 'FA-2.2-c1')

// FA-2.3 Christiana Ebigbo children
p({ key: 'FA-2.3-c1', lineageCode: 'FA-2.3.1', name: 'Okechukwu', isDeceased: true, gender: 'male' })
p({ key: 'FA-2.3-c2', lineageCode: 'FA-2.3.2', name: 'Emeka', gender: 'male' })
p({ key: 'FA-2.3-c3', lineageCode: 'FA-2.3.3', name: 'Obiageri', gender: 'female' })
p({ key: 'FA-2.3-c4', lineageCode: 'FA-2.3.4', name: 'Onyiauke', gender: 'male' })
p({ key: 'FA-2.3-c5', lineageCode: 'FA-2.3.5', name: 'Egbuna', gender: 'male' })
p({ key: 'FA-2.3-c6', lineageCode: 'FA-2.3.6', name: 'Nkechi', gender: 'female' })
parent('FA-2.3', 'FA-2.3-c1')
parent('FA-2.3', 'FA-2.3-c2')
parent('FA-2.3', 'FA-2.3-c3')
parent('FA-2.3', 'FA-2.3-c4')
parent('FA-2.3', 'FA-2.3-c5')
parent('FA-2.3', 'FA-2.3-c6')

// FA-2.4 Michael children (birth order: Chidebere=1, Chinenye=2, Chinonso=3, Ogochukwu=4,
//   Chukwuemeka=5, Chika=6, Nmasinachi=7, Nnamdi=8, Chiamaka=9, Chinelo=10, Okechukwu=11, Olisa=12)
p({ key: 'FA-2.4-c1', lineageCode: 'FA-2.4.1', name: 'Chidebere', isDeceased: true, gender: 'male' })
p({ key: 'FA-2.4.1', lineageCode: 'FA-2.4.2', name: 'Chinenye', gender: 'male' })
p({ key: 'FA-2.4.1-wife', lineageCode: 'FA-2.4.2-s1', name: 'Phina Onyinye', gender: 'female' })
p({ key: 'FA-2.4.2', lineageCode: 'FA-2.4.3', name: 'Chinonso', gender: 'male' })
p({ key: 'FA-2.4.2-wife', lineageCode: 'FA-2.4.3-s1', name: 'Sandra', gender: 'female' })
p({ key: 'FA-2.4-c4', lineageCode: 'FA-2.4.4', name: 'Ogochukwu', gender: 'female' })
p({ key: 'FA-2.4.3', lineageCode: 'FA-2.4.5', name: 'Chukwuemeka', gender: 'male' })
p({ key: 'FA-2.4.3-wife', lineageCode: 'FA-2.4.5-s1', name: 'Chinyere Blessing', gender: 'female' })
p({ key: 'FA-2.4.4', lineageCode: 'FA-2.4.6', name: 'Chika', gender: 'male' })
p({ key: 'FA-2.4.4-wife', lineageCode: 'FA-2.4.6-s1', name: 'Ifeoma', gender: 'female' })
p({ key: 'FA-2.4-c7', lineageCode: 'FA-2.4.7', name: 'Nmasinachi Dappa', gender: 'female', hometown: 'Ezeonyeasi' })
p({ key: 'FA-2.4.5', lineageCode: 'FA-2.4.8', name: 'Nnamdi', gender: 'male' })
p({ key: 'FA-2.4.5-wife', lineageCode: 'FA-2.4.8-s1', name: 'Gladys', gender: 'female' })
p({ key: 'FA-2.4-c9', lineageCode: 'FA-2.4.9', name: 'Chiamaka', gender: 'female' })
p({ key: 'FA-2.4-c10', lineageCode: 'FA-2.4.10', name: 'Chinelo', gender: 'female' })
p({ key: 'FA-2.4-c11', lineageCode: 'FA-2.4.11', name: 'Okechukwu', gender: 'male' })
p({ key: 'FA-2.4-c12', lineageCode: 'FA-2.4.12', name: 'Olisa', gender: 'male' })

parent('FA-2.4', 'FA-2.4-c1')
parent('FA-2.4', 'FA-2.4.1')
parent('FA-2.4', 'FA-2.4.2')
parent('FA-2.4', 'FA-2.4-c4')
parent('FA-2.4', 'FA-2.4.3')
parent('FA-2.4', 'FA-2.4.4')
parent('FA-2.4', 'FA-2.4-c7')
parent('FA-2.4', 'FA-2.4.5')
parent('FA-2.4', 'FA-2.4-c9')
parent('FA-2.4', 'FA-2.4-c10')
parent('FA-2.4', 'FA-2.4-c11')
parent('FA-2.4', 'FA-2.4-c12')
spouse('FA-2.4.1', 'FA-2.4.1-wife')
spouse('FA-2.4.2', 'FA-2.4.2-wife')
spouse('FA-2.4.3', 'FA-2.4.3-wife')
spouse('FA-2.4.4', 'FA-2.4.4-wife')
spouse('FA-2.4.5', 'FA-2.4.5-wife')

// FA-2.4.1/Chinenye (now FA-2.4.2) children
p({ key: 'FA-2.4.1-c1', lineageCode: 'FA-2.4.2.1', name: 'Ugochukwu', gender: 'male' })
p({ key: 'FA-2.4.1-c2', lineageCode: 'FA-2.4.2.2', name: 'Success Nmasichukwu', gender: 'male' })
p({ key: 'FA-2.4.1-c3', lineageCode: 'FA-2.4.2.3', name: 'Onyedika', gender: 'male' })
p({ key: 'FA-2.4.1-c4', lineageCode: 'FA-2.4.2.4', name: 'Somtochukwu', gender: 'male' })
parent('FA-2.4.1', 'FA-2.4.1-c1')
parent('FA-2.4.1', 'FA-2.4.1-c2')
parent('FA-2.4.1', 'FA-2.4.1-c3')
parent('FA-2.4.1', 'FA-2.4.1-c4')

// FA-2.4.2/Chinonso (now FA-2.4.3) children
p({ key: 'FA-2.4.2-c1', lineageCode: 'FA-2.4.3.1', name: 'Kosisochukwu', gender: 'female' })
parent('FA-2.4.2', 'FA-2.4.2-c1')

// FA-2.4.3/Chukwuemeka (now FA-2.4.5) children
p({ key: 'FA-2.4.3-c1', lineageCode: 'FA-2.4.5.1', name: 'Chidubem', gender: 'male' })
p({ key: 'FA-2.4.3-c2', lineageCode: 'FA-2.4.5.2', name: 'Munachiso', gender: 'male' })
p({ key: 'FA-2.4.3-c3', lineageCode: 'FA-2.4.5.3', name: 'Chidera', gender: 'female' })
p({ key: 'FA-2.4.3-c4', lineageCode: 'FA-2.4.5.4', name: 'Chiemelie', gender: 'female' })
parent('FA-2.4.3', 'FA-2.4.3-c1')
parent('FA-2.4.3', 'FA-2.4.3-c2')
parent('FA-2.4.3', 'FA-2.4.3-c3')
parent('FA-2.4.3', 'FA-2.4.3-c4')

// FA-2.4.4/Chika (now FA-2.4.6) children
p({ key: 'FA-2.4.4-c1', lineageCode: 'FA-2.4.6.1', name: 'Kamsiyochukwu', gender: 'male' })
p({ key: 'FA-2.4.4-c2', lineageCode: 'FA-2.4.6.2', name: 'Munachiso', gender: 'male' })
p({ key: 'FA-2.4.4-c3', lineageCode: 'FA-2.4.6.3', name: 'Chiaruka', gender: 'female' })
p({ key: 'FA-2.4.4-c4', lineageCode: 'FA-2.4.6.4', name: 'Chika', gender: 'female' })
p({ key: 'FA-2.4.4-c5', lineageCode: 'FA-2.4.6.5', name: 'Chikanyima', gender: 'female' })
parent('FA-2.4.4', 'FA-2.4.4-c1')
parent('FA-2.4.4', 'FA-2.4.4-c2')
parent('FA-2.4.4', 'FA-2.4.4-c3')
parent('FA-2.4.4', 'FA-2.4.4-c4')
parent('FA-2.4.4', 'FA-2.4.4-c5')

// FA-2.5 Theresa Okosisi children
p({ key: 'FA-2.5-c1', lineageCode: 'FA-2.5.1', name: 'Ogechi', gender: 'female' })
p({ key: 'FA-2.5-c2', lineageCode: 'FA-2.5.2', name: 'Onyekachi', gender: 'female' })
p({ key: 'FA-2.5-c3', lineageCode: 'FA-2.5.3', name: 'Chinazo', gender: 'female' })
p({ key: 'FA-2.5-c4', lineageCode: 'FA-2.5.4', name: 'Chioma', gender: 'female' })
p({ key: 'FA-2.5-c5', lineageCode: 'FA-2.5.5', name: 'Ezebuka', gender: 'male' })
p({ key: 'FA-2.5-c6', lineageCode: 'FA-2.5.6', name: 'Chinasa', gender: 'female' })
parent('FA-2.5', 'FA-2.5-c1')
parent('FA-2.5', 'FA-2.5-c2')
parent('FA-2.5', 'FA-2.5-c3')
parent('FA-2.5', 'FA-2.5-c4')
parent('FA-2.5', 'FA-2.5-c5')
parent('FA-2.5', 'FA-2.5-c6')

// FA-2.6 Agnes Anyikwa children
p({ key: 'FA-2.6-c1', lineageCode: 'FA-2.6.1', name: 'Ikechi', gender: 'male' })
p({ key: 'FA-2.6-c2', lineageCode: 'FA-2.6.2', name: 'Chiamaka', gender: 'female' })
p({ key: 'FA-2.6-c3', lineageCode: 'FA-2.6.3', name: 'Nonso', gender: 'male' })
p({ key: 'FA-2.6-c4', lineageCode: 'FA-2.6.4', name: 'Emeka', gender: 'male' })
parent('FA-2.6', 'FA-2.6-c1')
parent('FA-2.6', 'FA-2.6-c2')
parent('FA-2.6', 'FA-2.6-c3')
parent('FA-2.6', 'FA-2.6-c4')

// FA-2.8 Simon children
p({ key: 'FA-2.8-c1', lineageCode: 'FA-2.8.1', name: 'Munachiso', gender: 'male' })
p({ key: 'FA-2.8-c2', lineageCode: 'FA-2.8.2', name: 'Chukwuka', gender: 'male' })
p({ key: 'FA-2.8-c3', lineageCode: 'FA-2.8.3', name: 'Jidechukwu', gender: 'male' })
parent('FA-2.8', 'FA-2.8-c1')
parent('FA-2.8', 'FA-2.8-c2')
parent('FA-2.8', 'FA-2.8-c3')

// FA-2.9 Cosmas children
p({ key: 'FA-2.9-c1', lineageCode: 'FA-2.9.1', name: 'Chiamaka', gender: 'female' })
p({ key: 'FA-2.9-c2', lineageCode: 'FA-2.9.2', name: 'Ugochukwu', gender: 'male' })
p({ key: 'FA-2.9-c3', lineageCode: 'FA-2.9.3', name: 'Chidimma', gender: 'female' })
p({ key: 'FA-2.9-c4', lineageCode: 'FA-2.9.4', name: 'Chioma', gender: 'female' })
p({ key: 'FA-2.9-c5', lineageCode: 'FA-2.9.5', name: 'Kelechi', gender: 'male' })
parent('FA-2.9', 'FA-2.9-c1')
parent('FA-2.9', 'FA-2.9-c2')
parent('FA-2.9', 'FA-2.9-c3')
parent('FA-2.9', 'FA-2.9-c4')
parent('FA-2.9', 'FA-2.9-c5')

// FA-2.10 Uchechukwu children
p({ key: 'FA-2.10-c1', lineageCode: 'FA-2.10.1', name: 'Chukwuma', gender: 'male' })
p({ key: 'FA-2.10-c2', lineageCode: 'FA-2.10.2', name: 'Chisom', gender: 'male' })
parent('FA-2.10', 'FA-2.10-c1')
parent('FA-2.10', 'FA-2.10-c2')

// ── FA-3: Alfred ──────────────────────────────────────────────────────────────

p({ key: 'FA-3-wife1', lineageCode: 'FA-3-s1', name: 'Margaret', isDeceased: true, gender: 'female' })
p({ key: 'FA-3-wife2', lineageCode: 'FA-3-s2', name: 'Monica', gender: 'female' })
spouse('FA-3', 'FA-3-wife1')
spouse('FA-3', 'FA-3-wife2')

p({ key: 'FA-3.1', lineageCode: 'FA-3.1', name: 'Emmanuel', isDeceased: true, gender: 'male' })
p({ key: 'FA-3.1-wife', lineageCode: 'FA-3.1-s1', name: 'Patricia', gender: 'female' })
p({ key: 'FA-3.2', lineageCode: 'FA-3.2', name: 'Ernest', isDeceased: true, gender: 'male' })
p({ key: 'FA-3.2-wife', lineageCode: 'FA-3.2-s1', name: 'Amaka', gender: 'female' })
p({ key: 'FA-3.3', lineageCode: 'FA-3.3', name: 'Joseph', isDeceased: true, gender: 'male' })
p({ key: 'FA-3.3-wife', lineageCode: 'FA-3.3-s1', name: 'Chinwe', gender: 'female' })
p({ key: 'FA-3.4', lineageCode: 'FA-3.4', name: 'Augustine', isDeceased: true, gender: 'male' })
p({ key: 'FA-3.5', lineageCode: 'FA-3.5', name: 'Florence Elemike', gender: 'female', hometown: 'Akabo, Owerri' })
p({ key: 'FA-3.5-husband', lineageCode: 'FA-3.5-s1', name: 'Alpheus Elemike', gender: 'male', hometown: 'Akabo, Owerri' })
p({ key: 'FA-3.6', lineageCode: 'FA-3.6', name: 'Immaculata', isDeceased: true, gender: 'female' })
p({ key: 'FA-3.7', lineageCode: 'FA-3.7', name: 'Lucy', isDeceased: true, gender: 'female' })

parent('FA-3', 'FA-3.1')
parent('FA-3', 'FA-3.2')
parent('FA-3', 'FA-3.3')
parent('FA-3', 'FA-3.4')
parent('FA-3', 'FA-3.5')
parent('FA-3', 'FA-3.6')
parent('FA-3', 'FA-3.7')
spouse('FA-3.1', 'FA-3.1-wife')
spouse('FA-3.2', 'FA-3.2-wife')
spouse('FA-3.3', 'FA-3.3-wife')
spouse('FA-3.5', 'FA-3.5-husband')

// FA-3.1 Emmanuel children
p({ key: 'FA-3.1-c1', lineageCode: 'FA-3.1.1', name: 'Onyeka Ihionu', gender: 'female', hometown: 'Ezeonyeasi' })
p({ key: 'FA-3.1-c2', lineageCode: 'FA-3.1.2', name: 'Chidimma', gender: 'female' })
p({ key: 'FA-3.1-c3', lineageCode: 'FA-3.1.3', name: 'Chigaemezu', gender: 'male' })
p({ key: 'FA-3.1-c4', lineageCode: 'FA-3.1.4', name: 'Paschal', gender: 'male' })
parent('FA-3.1', 'FA-3.1-c1')
parent('FA-3.1', 'FA-3.1-c2')
parent('FA-3.1', 'FA-3.1-c3')
parent('FA-3.1', 'FA-3.1-c4')

// FA-3.2 Ernest children
p({ key: 'FA-3.2-c1', lineageCode: 'FA-3.2.1', name: 'Chianugo', gender: 'male' })
parent('FA-3.2', 'FA-3.2-c1')

// FA-3.3 Joseph children
p({ key: 'FA-3.3-c1', lineageCode: 'FA-3.3.1', name: 'Chidiebube', gender: 'male' })
p({ key: 'FA-3.3-c2', lineageCode: 'FA-3.3.2', name: 'Chibuikem', gender: 'male' })
p({ key: 'FA-3.3-c3', lineageCode: 'FA-3.3.3', name: 'Oluchukwu', gender: 'female' })
p({ key: 'FA-3.3-c4', lineageCode: 'FA-3.3.4', name: 'Patrick', isDeceased: true, gender: 'male' })
parent('FA-3.3', 'FA-3.3-c1')
parent('FA-3.3', 'FA-3.3-c2')
parent('FA-3.3', 'FA-3.3-c3')
parent('FA-3.3', 'FA-3.3-c4')

// FA-3.5 Florence Elemike children
p({ key: 'FA-3.5-c1', lineageCode: 'FA-3.5.1', name: 'Chinemere', gender: 'male' })
p({ key: 'FA-3.5-c2', lineageCode: 'FA-3.5.2', name: 'Nkoli', gender: 'female' })
p({ key: 'FA-3.5-c3', lineageCode: 'FA-3.5.3', name: 'Chidozie', isDeceased: true, gender: 'male' })
p({ key: 'FA-3.5-c4', lineageCode: 'FA-3.5.4', name: 'Ijeoma', gender: 'female' })
p({ key: 'FA-3.5-c5', lineageCode: 'FA-3.5.5', name: 'Hope', gender: 'female' })
p({ key: 'FA-3.5-c6', lineageCode: 'FA-3.5.6', name: 'Chikara', gender: 'female' })
p({ key: 'FA-3.5-c7', lineageCode: 'FA-3.5.7', name: 'Chidimma', gender: 'female' })
parent('FA-3.5', 'FA-3.5-c1')
parent('FA-3.5', 'FA-3.5-c2')
parent('FA-3.5', 'FA-3.5-c3')
parent('FA-3.5', 'FA-3.5-c4')
parent('FA-3.5', 'FA-3.5-c5')
parent('FA-3.5', 'FA-3.5-c6')
parent('FA-3.5', 'FA-3.5-c7')

// ─── FB BRANCH: CHIEGESIOKWU ──────────────────────────────────────────────────

p({ key: 'FB', lineageCode: 'FB', name: 'Chiegesiokwu', isDeceased: true, gender: 'male' })
parent('anyika', 'FB')

p({ key: 'FB-1', lineageCode: 'FB-1', name: 'Theresa Nwaka', isDeceased: true, gender: 'female', hometown: 'Umuomeji-Umuturu, Urualla' })
p({ key: 'FB-1-husband', lineageCode: 'FB-1-s1', name: 'Joseph Nwaka', gender: 'male', hometown: 'Umuomeji-Umuturu, Urualla' })
p({ key: 'FB-2', lineageCode: 'FB-2', name: 'Juliana', gender: 'female', hometown: 'Osina' })
p({ key: 'FB-3', lineageCode: 'FB-3', name: 'Felicia Onyekwere', isDeceased: true, gender: 'female', hometown: 'Umuturu, Urualla' })
p({ key: 'FB-3-husband', lineageCode: 'FB-3-s1', name: 'Mathias Onyekwere', gender: 'male', hometown: 'Umuturu, Urualla' })
p({ key: 'FB-4', lineageCode: 'FB-4', name: 'Maudeline', gender: 'female', hometown: 'Obiohia' })

parent('FB', 'FB-1')
parent('FB', 'FB-2')
parent('FB', 'FB-3')
parent('FB', 'FB-4')
spouse('FB-1', 'FB-1-husband')
spouse('FB-3', 'FB-3-husband')

// FB-3 Felicia children
p({ key: 'FB-3-c1', lineageCode: 'FB-3.1', name: 'Margaret', gender: 'female' })
p({ key: 'FB-3-c2', lineageCode: 'FB-3.2', name: 'Livinus', gender: 'male' })
p({ key: 'FB-3-c3', lineageCode: 'FB-3.3', name: 'Anna', gender: 'female' })
parent('FB-3', 'FB-3-c1')
parent('FB-3', 'FB-3-c2')
parent('FB-3', 'FB-3-c3')

// ─── FC BRANCH: MBALISI ───────────────────────────────────────────────────────

p({ key: 'FC', lineageCode: 'FC', name: 'Mbalisi', isDeceased: true, gender: 'male' })
parent('anyika', 'FC')

p({ key: 'FC-1', lineageCode: 'FC-1', name: 'Christopher', isDeceased: true, gender: 'male' })
p({ key: 'FC-1-wife1', lineageCode: 'FC-1-s1', name: 'Okuelu', isDeceased: true, gender: 'female' })
p({ key: 'FC-1-wife2', lineageCode: 'FC-1-s2', name: 'Alice', gender: 'female' })
p({ key: 'FC-2', lineageCode: 'FC-2', name: 'Silas', isDeceased: true, gender: 'male' })
p({ key: 'FC-2-wife', lineageCode: 'FC-2-s1', name: 'Julia', gender: 'female' })

parent('FC', 'FC-1')
parent('FC', 'FC-2')
spouse('FC-1', 'FC-1-wife1')
spouse('FC-1', 'FC-1-wife2')
spouse('FC-2', 'FC-2-wife')

// FC-1 Christopher children (birth order 1–11; gap at 4–7 filled with unassigned children)
p({ key: 'FC-1.1', lineageCode: 'FC-1.1', name: 'Daniel', isDeceased: true, gender: 'male' })
p({ key: 'FC-1.1-wife', lineageCode: 'FC-1.1-s1', name: 'Anthonia', gender: 'female' })
p({ key: 'FC-1.2', lineageCode: 'FC-1.2', name: 'Ifeanyi', gender: 'male' })
p({ key: 'FC-1.2-wife', lineageCode: 'FC-1.2-s1', name: 'Chizoba', gender: 'female' })
p({ key: 'FC-1.3', lineageCode: 'FC-1.3', name: 'Osita', gender: 'male' })
p({ key: 'FC-1.3-wife', lineageCode: 'FC-1.3-s1', name: 'Nkiru', gender: 'female' })
p({ key: 'FC-1-c4', lineageCode: 'FC-1.4', name: 'Chinelo', isDeceased: true, gender: 'female' })
p({ key: 'FC-1-c5', lineageCode: 'FC-1.5', name: 'Chijioke', isDeceased: true, gender: 'male' })
p({ key: 'FC-1-c6', lineageCode: 'FC-1.6', name: 'Chinelo', gender: 'female' })
p({ key: 'FC-1-c7', lineageCode: 'FC-1.7', name: 'Chinagorom Umeh', gender: 'female', hometown: 'Mbalisi' })
p({ key: 'FC-1.8', lineageCode: 'FC-1.8', name: 'Chika', gender: 'male' })
p({ key: 'FC-1.8-wife', lineageCode: 'FC-1.8-s1', name: 'Chinenye', gender: 'female' })
p({ key: 'FC-1.9', lineageCode: 'FC-1.9', name: 'Chijioke', gender: 'male' })
p({ key: 'FC-1.9-wife', lineageCode: 'FC-1.9-s1', name: 'Osinachi', gender: 'female' })
p({ key: 'FC-1.10', lineageCode: 'FC-1.10', name: 'Uchenna', gender: 'male' })
p({ key: 'FC-1.10-wife', lineageCode: 'FC-1.10-s1', name: 'Chinenye', gender: 'female' })
p({ key: 'FC-1-c11', lineageCode: 'FC-1.11', name: 'Ifeyinwa Mmuomara', gender: 'female', hometown: 'Mbalisi' })

parent('FC-1', 'FC-1.1')
parent('FC-1', 'FC-1.2')
parent('FC-1', 'FC-1.3')
parent('FC-1', 'FC-1-c4')
parent('FC-1', 'FC-1-c5')
parent('FC-1', 'FC-1-c6')
parent('FC-1', 'FC-1-c7')
parent('FC-1', 'FC-1.8')
parent('FC-1', 'FC-1.9')
parent('FC-1', 'FC-1.10')
parent('FC-1', 'FC-1-c11')
spouse('FC-1.1', 'FC-1.1-wife')
spouse('FC-1.2', 'FC-1.2-wife')
spouse('FC-1.3', 'FC-1.3-wife')
spouse('FC-1.8', 'FC-1.8-wife')
spouse('FC-1.9', 'FC-1.9-wife')
spouse('FC-1.10', 'FC-1.10-wife')

// FC-1.1 Daniel children
p({ key: 'FC-1.1.1', lineageCode: 'FC-1.1.1', name: 'Obinna', gender: 'male' })
p({ key: 'FC-1.1.1-wife', lineageCode: 'FC-1.1.1-s1', name: 'Chinenye', gender: 'female' })
p({ key: 'FC-1.1-c2', lineageCode: 'FC-1.1.2', name: 'Nnenna', gender: 'female' })
p({ key: 'FC-1.1-c3', lineageCode: 'FC-1.1.3', name: 'Chizitere', gender: 'female' })
parent('FC-1.1', 'FC-1.1.1')
parent('FC-1.1', 'FC-1.1-c2')
parent('FC-1.1', 'FC-1.1-c3')
spouse('FC-1.1.1', 'FC-1.1.1-wife')

// FC-1.1.1 Obinna children
p({ key: 'FC-1.1.1-c1', lineageCode: 'FC-1.1.1.1', name: 'Chukwuebuka Israel', gender: 'male' })
p({ key: 'FC-1.1.1-c2', lineageCode: 'FC-1.1.1.2', name: 'Chinecherem Goodnews', gender: 'male' })
parent('FC-1.1.1', 'FC-1.1.1-c1')
parent('FC-1.1.1', 'FC-1.1.1-c2')

// FC-1.2 Ifeanyi children
p({ key: 'FC-1.2-c1', lineageCode: 'FC-1.2.1', name: 'Mmesomachukwu', gender: 'male' })
p({ key: 'FC-1.2-c2', lineageCode: 'FC-1.2.2', name: 'Ebubechukwu', gender: 'male' })
p({ key: 'FC-1.2-c3', lineageCode: 'FC-1.2.3', name: 'Chikwesili', gender: 'male' })
parent('FC-1.2', 'FC-1.2-c1')
parent('FC-1.2', 'FC-1.2-c2')
parent('FC-1.2', 'FC-1.2-c3')

// FC-1.3 Osita children
p({ key: 'FC-1.3-c1', lineageCode: 'FC-1.3.1', name: 'Kamsiyochukwu', gender: 'male' })
parent('FC-1.3', 'FC-1.3-c1')

// FC-1.8 Chika children
p({ key: 'FC-1.8-c1', lineageCode: 'FC-1.8.1', name: 'Chizitelu', gender: 'male' })
p({ key: 'FC-1.8-c2', lineageCode: 'FC-1.8.2', name: 'Chikaima', gender: 'female' })
p({ key: 'FC-1.8-c3', lineageCode: 'FC-1.8.3', name: 'Chizaram', gender: 'female' })
p({ key: 'FC-1.8-c4', lineageCode: 'FC-1.8.4', name: 'Chimereze', gender: 'male' })
parent('FC-1.8', 'FC-1.8-c1')
parent('FC-1.8', 'FC-1.8-c2')
parent('FC-1.8', 'FC-1.8-c3')
parent('FC-1.8', 'FC-1.8-c4')

// FC-1.9 Chijioke children
p({ key: 'FC-1.9-c1', lineageCode: 'FC-1.9.1', name: 'Chidera', gender: 'male' })
p({ key: 'FC-1.9-c2', lineageCode: 'FC-1.9.2', name: 'Chikamso', gender: 'male' })
p({ key: 'FC-1.9-c3', lineageCode: 'FC-1.9.3', name: 'Ejike', gender: 'male' })
parent('FC-1.9', 'FC-1.9-c1')
parent('FC-1.9', 'FC-1.9-c2')
parent('FC-1.9', 'FC-1.9-c3')

// FC-1.10 Uchenna children
p({ key: 'FC-1.10-c1', lineageCode: 'FC-1.10.1', name: 'Chinaecherem', gender: 'male' })
parent('FC-1.10', 'FC-1.10-c1')

// FC-2 Silas children
p({ key: 'FC-2.1', lineageCode: 'FC-2.1', name: 'Donatus', gender: 'male' })
p({ key: 'FC-2.1-wife', lineageCode: 'FC-2.1-s1', name: 'Anna', gender: 'female' })
p({ key: 'FC-2.2', lineageCode: 'FC-2.2', name: 'Violet Okaraonyemma', gender: 'female', hometown: 'Ozuakoli, Urualla' })
p({ key: 'FC-2.2-husband', lineageCode: 'FC-2.2-s1', name: 'Innocent Okaraonyemma', gender: 'male', hometown: 'Ozuakoli, Urualla' })
p({ key: 'FC-2-c3', lineageCode: 'FC-2.3', name: 'Celestine', isDeceased: true, gender: 'male' })
p({ key: 'FC-2-c4', lineageCode: 'FC-2.4', name: 'Eucharia', isDeceased: true, gender: 'female' })
p({ key: 'FC-2-c5', lineageCode: 'FC-2.5', name: 'Eunice', isDeceased: true, gender: 'female' })
p({ key: 'FC-2-c6', lineageCode: 'FC-2.6', name: 'Paulinus', isDeceased: true, gender: 'male' })
p({ key: 'FC-2-c7', lineageCode: 'FC-2.7', name: 'Valentine', isDeceased: true, gender: 'male' })
p({ key: 'FC-2-c8', lineageCode: 'FC-2.8', name: 'Anthony', isDeceased: true, gender: 'male' })

parent('FC-2', 'FC-2.1')
parent('FC-2', 'FC-2.2')
parent('FC-2', 'FC-2-c3')
parent('FC-2', 'FC-2-c4')
parent('FC-2', 'FC-2-c5')
parent('FC-2', 'FC-2-c6')
parent('FC-2', 'FC-2-c7')
parent('FC-2', 'FC-2-c8')
spouse('FC-2.1', 'FC-2.1-wife')
spouse('FC-2.2', 'FC-2.2-husband')

// FC-2.1 Donatus children
p({ key: 'FC-2.1-c1', lineageCode: 'FC-2.1.1', name: 'Chidozie', gender: 'male' })
p({ key: 'FC-2.1-c2', lineageCode: 'FC-2.1.2', name: 'Chidimma', gender: 'female' })
p({ key: 'FC-2.1-c3', lineageCode: 'FC-2.1.3', name: 'Chinenye', gender: 'female' })
p({ key: 'FC-2.1-c4', lineageCode: 'FC-2.1.4', name: 'Udoka', gender: 'male' })
p({ key: 'FC-2.1-c5', lineageCode: 'FC-2.1.5', name: 'Ngozi', gender: 'female' })
p({ key: 'FC-2.1-c6', lineageCode: 'FC-2.1.6', name: 'Ugochi', isDeceased: true, gender: 'female' })
p({ key: 'FC-2.1-c7', lineageCode: 'FC-2.1.7', name: 'Chinecherem', gender: 'female' })
parent('FC-2.1', 'FC-2.1-c1')
parent('FC-2.1', 'FC-2.1-c2')
parent('FC-2.1', 'FC-2.1-c3')
parent('FC-2.1', 'FC-2.1-c4')
parent('FC-2.1', 'FC-2.1-c5')
parent('FC-2.1', 'FC-2.1-c6')
parent('FC-2.1', 'FC-2.1-c7')

// FC-2.2 Violet Okaraonyemma children
p({ key: 'FC-2.2-c1', lineageCode: 'FC-2.2.1', name: 'Arinze', gender: 'male' })
p({ key: 'FC-2.2-c2', lineageCode: 'FC-2.2.2', name: 'Chibueze', gender: 'male' })
p({ key: 'FC-2.2-c3', lineageCode: 'FC-2.2.3', name: 'Nzubechukwu', gender: 'male' })
p({ key: 'FC-2.2-c4', lineageCode: 'FC-2.2.4', name: 'Onyedikachi', gender: 'male' })
p({ key: 'FC-2.2-c5', lineageCode: 'FC-2.2.5', name: 'Nnenna', gender: 'female' })
p({ key: 'FC-2.2-c6', lineageCode: 'FC-2.2.6', name: 'Chidera', isDeceased: true, gender: 'male' })
parent('FC-2.2', 'FC-2.2-c1')
parent('FC-2.2', 'FC-2.2-c2')
parent('FC-2.2', 'FC-2.2-c3')
parent('FC-2.2', 'FC-2.2-c4')
parent('FC-2.2', 'FC-2.2-c5')
parent('FC-2.2', 'FC-2.2-c6')

// ─── MAIN SEED FUNCTION ───────────────────────────────────────────────────────

async function main() {
  console.log('Clearing existing data...')
  await prisma.photo.deleteMany()
  await prisma.user.deleteMany()
  await prisma.spouseRelationship.deleteMany()
  await prisma.personRelationship.deleteMany()
  await prisma.person.deleteMany()

  console.log(`Creating ${persons.length} persons...`)
  const idMap = new Map<string, string>()

  for (const input of persons) {
    const record = await prisma.person.create({
      data: {
        lineageCode: input.lineageCode ?? null,
        name: input.name,
        aliases: input.aliases ?? null,
        isDeceased: input.isDeceased ?? false,
        gender: input.gender ?? null,
        occupation: input.occupation ?? null,
        hometown: input.hometown ?? null,
      },
    })
    idMap.set(input.key, record.id)
  }

  console.log(`Creating ${parentRels.length} parent-child relationships...`)
  for (const rel of parentRels) {
    const parentId = idMap.get(rel.parentKey)
    const childId = idMap.get(rel.childKey)
    if (!parentId || !childId) {
      console.warn(`Skipping relation ${rel.parentKey} -> ${rel.childKey} (missing id)`)
      continue
    }
    await prisma.personRelationship.create({ data: { parentId, childId } })
  }

  console.log(`Creating ${spouseRels.length} spouse relationships...`)
  for (const rel of spouseRels) {
    const person1Id = idMap.get(rel.key1)
    const person2Id = idMap.get(rel.key2)
    if (!person1Id || !person2Id) {
      console.warn(`Skipping spouse ${rel.key1} <-> ${rel.key2} (missing id)`)
      continue
    }
    await prisma.spouseRelationship.create({ data: { person1Id, person2Id } })
  }

  // Create admin user
  console.log('Creating admin user...')
  const adminHash = await bcrypt.hash('admin123', 12)
  await prisma.user.create({
    data: {
      email: 'admin@anyika.local',
      passwordHash: adminHash,
      name: 'Family Admin',
      role: 'admin',
      approved: true,
    },
  })

  // Link the admin to Fr. Innocent Ezeonyeasi (FA-2.11)
  const innocentId = idMap.get('FA-2.11')
  if (innocentId) {
    await prisma.user.update({
      where: { email: 'admin@anyika.local' },
      data: { personId: innocentId },
    })
  }

  console.log(`\nSeed complete!`)
  console.log(`  Persons: ${persons.length}`)
  console.log(`  Parent relationships: ${parentRels.length}`)
  console.log(`  Spouse relationships: ${spouseRels.length}`)
  console.log(`\nAdmin login:`)
  console.log(`  Email: admin@anyika.local`)
  console.log(`  Password: admin123`)
  console.log(`  (Change this password after first login)`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
