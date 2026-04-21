import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const VOCAB = [
  { hanzi: '你好', pinyin: 'nǐ hǎo', meaningVi: 'xin chào', hskLevel: 1, frequencyRank: 1 },
  { hanzi: '谢谢', pinyin: 'xièxie', meaningVi: 'cảm ơn', hskLevel: 1, frequencyRank: 2 },
  { hanzi: '再见', pinyin: 'zàijiàn', meaningVi: 'tạm biệt', hskLevel: 1, frequencyRank: 3 },
  { hanzi: '我', pinyin: 'wǒ', meaningVi: 'tôi', hskLevel: 1, frequencyRank: 4 },
  { hanzi: '你', pinyin: 'nǐ', meaningVi: 'bạn', hskLevel: 1, frequencyRank: 5 },
  { hanzi: '是', pinyin: 'shì', meaningVi: 'là', hskLevel: 1, frequencyRank: 6 },
  { hanzi: '吃', pinyin: 'chī', meaningVi: 'ăn', hskLevel: 1, frequencyRank: 20 },
  { hanzi: '喝', pinyin: 'hē', meaningVi: 'uống', hskLevel: 1, frequencyRank: 21 },
  { hanzi: '红色', pinyin: 'hóngsè', meaningVi: 'màu đỏ', hskLevel: 2, frequencyRank: 120 },
  { hanzi: '衬衫', pinyin: 'chènshān', meaningVi: 'áo sơ mi', hskLevel: 3, frequencyRank: 450 },
  { hanzi: '尺码', pinyin: 'chǐmǎ', meaningVi: 'kích cỡ (quần áo)', hskLevel: 3, frequencyRank: 600 },
  { hanzi: '菜单', pinyin: 'càidān', meaningVi: 'thực đơn', hskLevel: 3, frequencyRank: 500 },
  { hanzi: '虽然', pinyin: 'suīrán', meaningVi: 'mặc dù', hskLevel: 3, frequencyRank: 700 },
  { hanzi: '而且', pinyin: 'érqiě', meaningVi: 'hơn nữa', hskLevel: 3, frequencyRank: 720 },
  { hanzi: '经验', pinyin: 'jīngyàn', meaningVi: 'kinh nghiệm', hskLevel: 4, frequencyRank: 900 },
];

const SCENARIOS = [
  {
    slug: 'shopping_clothes',
    nameVi: 'Mua quần áo',
    descVi: 'Bạn đi mua quần áo ở cửa hàng, trò chuyện với nhân viên bán hàng',
    personaName: '小红',
    personaDesc: 'Nhân viên bán hàng trẻ, thân thiện, nhiệt tình',
    minHsk: 2,
    maxHsk: 3,
    keywords: ['颜色', '尺码', '价格', '试穿'],
  },
  {
    slug: 'restaurant',
    nameVi: 'Gọi món ăn',
    descVi: 'Bạn vào nhà hàng Trung, gọi món và hỏi nhân viên',
    personaName: '大明',
    personaDesc: 'Nhân viên phục vụ nam, lịch sự, hay gợi ý món',
    minHsk: 2,
    maxHsk: 3,
    keywords: ['菜单', '推荐', '辣', '份'],
  },
  {
    slug: 'asking_directions',
    nameVi: 'Hỏi đường',
    descVi: 'Bạn đi lạc, hỏi đường một người dân địa phương',
    personaName: '阿姨',
    personaDesc: 'Người phụ nữ trung niên nhiệt tình, quen thuộc khu vực',
    minHsk: 2,
    maxHsk: 3,
    keywords: ['左转', '右转', '直走', '路口'],
  },
  {
    slug: 'job_interview',
    nameVi: 'Phỏng vấn xin việc',
    descVi: 'Bạn đang phỏng vấn xin việc tại công ty Trung Quốc',
    personaName: '王经理',
    personaDesc: 'Nhà tuyển dụng, nghiêm túc nhưng công bằng',
    minHsk: 4,
    maxHsk: 5,
    keywords: ['经验', '技能', '薪资', '职位'],
  },
  {
    slug: 'doctor_visit',
    nameVi: 'Khám bệnh',
    descVi: 'Bạn đi khám bệnh, mô tả triệu chứng cho bác sĩ',
    personaName: '李医生',
    personaDesc: 'Bác sĩ nội khoa, ân cần, hỏi han kỹ lưỡng',
    minHsk: 3,
    maxHsk: 4,
    keywords: ['症状', '药', '检查', '过敏'],
  },
  {
    slug: 'rent_apartment',
    nameVi: 'Thuê nhà',
    descVi: 'Bạn đang xem nhà cho thuê, trao đổi với chủ nhà',
    personaName: '张阿姨',
    personaDesc: 'Chủ nhà trung niên, thoải mái thương lượng',
    minHsk: 4,
    maxHsk: 5,
    keywords: ['租金', '押金', '合同', '设施'],
  },
];

const ACHIEVEMENTS = [
  { code: 'streak_7', nameVi: '7 ngày liên tiếp', descVi: 'Học liên tục 7 ngày không nghỉ', xpReward: 100, criteria: { type: 'streak', value: 7 } },
  { code: 'streak_30', nameVi: '30 ngày liên tiếp', descVi: 'Kỷ lục 30 ngày không ngắt', xpReward: 500, criteria: { type: 'streak', value: 30 } },
  { code: 'chars_100', nameVi: 'Viết 100 chữ Hán', descVi: 'Luyện viết đủ 100 chữ khác nhau', xpReward: 200, criteria: { type: 'chars_written', value: 100 } },
  { code: 'hsk3_vocab', nameVi: 'HSK 3 Vocabulary', descVi: 'Thuộc toàn bộ từ vựng HSK 3', xpReward: 500, criteria: { type: 'vocab_mastered_hsk', value: 3 } },
  { code: 'first_conv', nameVi: 'Cuộc trò chuyện đầu tiên', descVi: 'Hoàn thành session hội thoại AI đầu tiên', xpReward: 50, criteria: { type: 'conversation_completed', value: 1 } },
];

async function main() {
  console.log('🌱 Seeding database...');

  for (const v of VOCAB) {
    await prisma.vocabulary.upsert({
      where: { hanzi: v.hanzi },
      update: {},
      create: {
        ...v,
        exampleSentences: [
          { hanzi: `${v.hanzi}。`, pinyin: v.pinyin, vi: v.meaningVi },
        ],
      },
    });
  }
  console.log(`  ✓ ${VOCAB.length} vocabulary entries`);

  for (const s of SCENARIOS) {
    await prisma.scenario.upsert({
      where: { slug: s.slug },
      update: {},
      create: s,
    });
  }
  console.log(`  ✓ ${SCENARIOS.length} scenarios`);

  for (const a of ACHIEVEMENTS) {
    await prisma.achievement.upsert({
      where: { code: a.code },
      update: {},
      create: a,
    });
  }
  console.log(`  ✓ ${ACHIEVEMENTS.length} achievements`);

  console.log('✅ Seed complete');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
