// This file is required for Expo/React Native SQLite migrations - https://orm.drizzle.team/quick-sqlite/expo

import journal from './meta/_journal.json';
import m0000 from './0000_icy_firestar.sql';
import m0001 from './0001_eager_grandmaster.sql';
import m0002 from './0002_complex_stryfe.sql';
import m0003 from './0003_vengeful_xavin.sql';
import m0004 from './0004_classy_tarantula.sql';
import m0005 from './0005_spooky_stellaris.sql';
import m0006 from './0006_tricky_pepper_potts.sql';
import m0007 from './0007_card_tag_integrity.sql';

export default {
  journal,
  migrations: {
    m0000,
    m0001,
    m0002,
    m0003,
    m0004,
    m0005,
    m0006,
    m0007,
  },
};
