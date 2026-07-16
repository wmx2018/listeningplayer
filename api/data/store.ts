import { User, Grade, Subject, Version, CustomDirectory, Unit, Word, WrongWord, Setting, UserSetting } from '../types';

const now = new Date();

export const users: User[] = [
  {
    id: 1,
    email: 'admin@listeningplayer.com',
    password: 'admin123',
    role: 'admin',
    nickname: '管理员',
    created_at: now,
    updated_at: now,
  },
  {
    id: 2,
    email: 'student@listeningplayer.com',
    password: 'student123',
    role: 'student',
    nickname: '学生用户',
    created_at: now,
    updated_at: now,
  },
];

export const grades: Grade[] = [
  { id: 1, name: '一年级', order_num: 1, created_at: now },
  { id: 2, name: '二年级', order_num: 2, created_at: now },
  { id: 3, name: '三年级', order_num: 3, created_at: now },
  { id: 4, name: '四年级', order_num: 4, created_at: now },
  { id: 5, name: '五年级', order_num: 5, created_at: now },
  { id: 6, name: '六年级', order_num: 6, created_at: now },
  { id: 7, name: '初一', order_num: 7, created_at: now },
  { id: 8, name: '初二', order_num: 8, created_at: now },
  { id: 9, name: '初三', order_num: 9, created_at: now },
];

export const subjects: Subject[] = [
  { id: 1, name: '英语', grade_id: 1, order_num: 1, created_at: now },
  { id: 2, name: '语文', grade_id: 1, order_num: 2, created_at: now },
  { id: 3, name: '英语', grade_id: 2, order_num: 1, created_at: now },
  { id: 4, name: '语文', grade_id: 2, order_num: 2, created_at: now },
  { id: 5, name: '英语', grade_id: 3, order_num: 1, created_at: now },
  { id: 6, name: '语文', grade_id: 3, order_num: 2, created_at: now },
  { id: 7, name: '英语', grade_id: 4, order_num: 1, created_at: now },
  { id: 8, name: '语文', grade_id: 4, order_num: 2, created_at: now },
  { id: 9, name: '英语', grade_id: 5, order_num: 1, created_at: now },
  { id: 10, name: '语文', grade_id: 5, order_num: 2, created_at: now },
  { id: 11, name: '英语', grade_id: 6, order_num: 1, created_at: now },
  { id: 12, name: '语文', grade_id: 6, order_num: 2, created_at: now },
  { id: 13, name: '英语', grade_id: 7, order_num: 1, created_at: now },
  { id: 14, name: '语文', grade_id: 7, order_num: 2, created_at: now },
  { id: 15, name: '英语', grade_id: 8, order_num: 1, created_at: now },
  { id: 16, name: '语文', grade_id: 8, order_num: 2, created_at: now },
  { id: 17, name: '英语', grade_id: 9, order_num: 1, created_at: now },
  { id: 18, name: '语文', grade_id: 9, order_num: 2, created_at: now },
];

export const versions: Version[] = [
  { id: 1, name: '人教PEP版', grade_id: 1, subject_id: 1, order_num: 1, created_at: now },
  { id: 2, name: '人教部编版', grade_id: 1, subject_id: 2, order_num: 1, created_at: now },
  { id: 3, name: '人教PEP版', grade_id: 2, subject_id: 3, order_num: 1, created_at: now },
  { id: 4, name: '人教部编版', grade_id: 2, subject_id: 4, order_num: 1, created_at: now },
  { id: 5, name: '人教PEP版', grade_id: 3, subject_id: 5, order_num: 1, created_at: now },
  { id: 6, name: '人教部编版', grade_id: 3, subject_id: 6, order_num: 1, created_at: now },
  { id: 7, name: '人教PEP版', grade_id: 4, subject_id: 7, order_num: 1, created_at: now },
  { id: 8, name: '人教部编版', grade_id: 4, subject_id: 8, order_num: 1, created_at: now },
  { id: 9, name: '人教PEP版', grade_id: 5, subject_id: 9, order_num: 1, created_at: now },
  { id: 10, name: '人教部编版', grade_id: 5, subject_id: 10, order_num: 1, created_at: now },
  { id: 11, name: '人教PEP版', grade_id: 6, subject_id: 11, order_num: 1, created_at: now },
  { id: 12, name: '人教部编版', grade_id: 6, subject_id: 12, order_num: 1, created_at: now },
  { id: 13, name: '人教新目标版', grade_id: 7, subject_id: 13, order_num: 1, created_at: now },
  { id: 14, name: '人教部编版', grade_id: 7, subject_id: 14, order_num: 1, created_at: now },
  { id: 15, name: '人教新目标版', grade_id: 8, subject_id: 15, order_num: 1, created_at: now },
  { id: 16, name: '人教部编版', grade_id: 8, subject_id: 16, order_num: 1, created_at: now },
  { id: 17, name: '人教新目标版', grade_id: 9, subject_id: 17, order_num: 1, created_at: now },
  { id: 18, name: '人教部编版', grade_id: 9, subject_id: 18, order_num: 1, created_at: now },
];

export const customDirectories: CustomDirectory[] = [
  { id: 1, name: '高频词汇', description: '常用高频单词', unit_id: 1, grade_id: 1, subject_id: 1, version_id: 1, order_num: 1, created_at: now },
  { id: 2, name: '易混单词', description: '容易混淆的单词', unit_id: 1, grade_id: 1, subject_id: 1, version_id: 1, order_num: 2, created_at: now },
  { id: 3, name: '重点词汇', description: '本单元重点单词', unit_id: 6, grade_id: 7, subject_id: 13, version_id: 13, order_num: 1, created_at: now },
];

export const units: Unit[] = [
  { id: 1, name: 'Unit 1', grade_id: 1, subject_id: 1, version_id: 1, order_num: 1, created_at: now },
  { id: 2, name: 'Unit 2', grade_id: 1, subject_id: 1, version_id: 1, order_num: 2, created_at: now },
  { id: 3, name: 'Unit 3', grade_id: 1, subject_id: 1, version_id: 1, order_num: 3, created_at: now },
  { id: 4, name: '第一单元', grade_id: 1, subject_id: 2, version_id: 2, order_num: 1, created_at: now },
  { id: 5, name: '第二单元', grade_id: 1, subject_id: 2, version_id: 2, order_num: 2, created_at: now },
  { id: 6, name: 'Unit 1', grade_id: 7, subject_id: 13, version_id: 13, order_num: 1, created_at: now },
  { id: 7, name: 'Unit 2', grade_id: 7, subject_id: 13, version_id: 13, order_num: 2, created_at: now },
  { id: 8, name: 'Unit 3', grade_id: 7, subject_id: 13, version_id: 13, order_num: 3, created_at: now },
  { id: 9, name: '第一单元', grade_id: 4, subject_id: 8, version_id: 8, order_num: 1, created_at: now },
  { id: 10, name: '第二单元', grade_id: 4, subject_id: 8, version_id: 8, order_num: 2, created_at: now },
  { id: 11, name: '第三单元', grade_id: 4, subject_id: 8, version_id: 8, order_num: 3, created_at: now },
];

export const words: Word[] = [
  { id: 1, word: 'apple', phonetic: '/ˈæpl/', meaning: '苹果', unit_id: 1, grade_id: 1, subject_id: 1, version_id: 1, order_num: 1, created_at: now },
  { id: 2, word: 'banana', phonetic: '/bəˈnænə/', meaning: '香蕉', unit_id: 1, grade_id: 1, subject_id: 1, version_id: 1, order_num: 2, created_at: now },
  { id: 3, word: 'cat', phonetic: '/kæt/', meaning: '猫', unit_id: 1, grade_id: 1, subject_id: 1, version_id: 1, order_num: 3, created_at: now },
  { id: 4, word: 'dog', phonetic: '/dɒɡ/', meaning: '狗', unit_id: 1, grade_id: 1, subject_id: 1, version_id: 1, order_num: 4, created_at: now },
  { id: 5, word: 'elephant', phonetic: '/ˈelɪfənt/', meaning: '大象', unit_id: 1, grade_id: 1, subject_id: 1, version_id: 1, order_num: 5, created_at: now },
  { id: 6, word: 'fish', phonetic: '/fɪʃ/', meaning: '鱼', unit_id: 2, grade_id: 1, subject_id: 1, version_id: 1, order_num: 1, created_at: now },
  { id: 7, word: 'girl', phonetic: '/ɡɜːl/', meaning: '女孩', unit_id: 2, grade_id: 1, subject_id: 1, version_id: 1, order_num: 2, created_at: now },
  { id: 8, word: 'hand', phonetic: '/hænd/', meaning: '手', unit_id: 2, grade_id: 1, subject_id: 1, version_id: 1, order_num: 3, created_at: now },
  { id: 9, word: 'ice', phonetic: '/aɪs/', meaning: '冰', unit_id: 2, grade_id: 1, subject_id: 1, version_id: 1, order_num: 4, created_at: now },
  { id: 10, word: 'jump', phonetic: '/dʒʌmp/', meaning: '跳', unit_id: 2, grade_id: 1, subject_id: 1, version_id: 1, order_num: 5, created_at: now },
  { id: 11, word: '美丽', phonetic: '', meaning: '好看、漂亮', unit_id: 4, grade_id: 1, subject_id: 2, version_id: 2, order_num: 1, created_at: now },
  { id: 12, word: '高兴', phonetic: '', meaning: '愉快、快乐', unit_id: 4, grade_id: 1, subject_id: 2, version_id: 2, order_num: 2, created_at: now },
  { id: 13, word: '学习', phonetic: '', meaning: '读书、上学', unit_id: 4, grade_id: 1, subject_id: 2, version_id: 2, order_num: 3, created_at: now },
  { id: 14, word: '朋友', phonetic: '', meaning: '同伴、伙伴', unit_id: 4, grade_id: 1, subject_id: 2, version_id: 2, order_num: 4, created_at: now },
  { id: 15, word: '可爱', phonetic: '', meaning: '讨人喜欢', unit_id: 4, grade_id: 1, subject_id: 2, version_id: 2, order_num: 5, created_at: now },
  { id: 16, word: 'family', phonetic: '/ˈfæməli/', meaning: '家庭', unit_id: 6, grade_id: 7, subject_id: 13, version_id: 13, order_num: 1, created_at: now },
  { id: 17, word: 'school', phonetic: '/skuːl/', meaning: '学校', unit_id: 6, grade_id: 7, subject_id: 13, version_id: 13, order_num: 2, created_at: now },
  { id: 18, word: 'teacher', phonetic: '/ˈtiːtʃə/', meaning: '老师', unit_id: 6, grade_id: 7, subject_id: 13, version_id: 13, order_num: 3, created_at: now },
  { id: 19, word: 'student', phonetic: '/ˈstjuːdnt/', meaning: '学生', unit_id: 6, grade_id: 7, subject_id: 13, version_id: 13, order_num: 4, created_at: now },
  { id: 20, word: 'classroom', phonetic: '/ˈklɑːsruːm/', meaning: '教室', unit_id: 6, grade_id: 7, subject_id: 13, version_id: 13, order_num: 5, created_at: now },
  { id: 21, word: '奇观', phonetic: 'qí guān', meaning: '雄伟美丽而又罕见的景象', unit_id: 9, grade_id: 4, subject_id: 8, version_id: 8, order_num: 1, created_at: now },
  { id: 22, word: '农历', phonetic: 'nóng lì', meaning: '中国传统历法', unit_id: 9, grade_id: 4, subject_id: 8, version_id: 8, order_num: 2, created_at: now },
  { id: 23, word: '据说', phonetic: 'jù shuō', meaning: '据别人说', unit_id: 9, grade_id: 4, subject_id: 8, version_id: 8, order_num: 3, created_at: now },
  { id: 24, word: '宽阔', phonetic: 'kuān kuò', meaning: '面积大、范围广', unit_id: 9, grade_id: 4, subject_id: 8, version_id: 8, order_num: 4, created_at: now },
  { id: 25, word: '笼罩', phonetic: 'lǒng zhào', meaning: '像笼子似的罩在上面', unit_id: 9, grade_id: 4, subject_id: 8, version_id: 8, order_num: 5, created_at: now },
  { id: 26, word: '薄雾', phonetic: 'bó wù', meaning: '淡薄的雾气', unit_id: 9, grade_id: 4, subject_id: 8, version_id: 8, order_num: 6, created_at: now },
  { id: 27, word: '逐渐', phonetic: 'zhú jiàn', meaning: '渐渐', unit_id: 9, grade_id: 4, subject_id: 8, version_id: 8, order_num: 7, created_at: now },
  { id: 28, word: '人山人海', phonetic: 'rén shān rén hǎi', meaning: '形容人非常多', unit_id: 9, grade_id: 4, subject_id: 8, version_id: 8, order_num: 8, created_at: now },
  { id: 29, word: '滚动', phonetic: 'gǔn dòng', meaning: '物体转动着移动', unit_id: 9, grade_id: 4, subject_id: 8, version_id: 8, order_num: 9, created_at: now },
  { id: 30, word: '顿时', phonetic: 'dùn shí', meaning: '立刻、马上', unit_id: 9, grade_id: 4, subject_id: 8, version_id: 8, order_num: 10, created_at: now },
  { id: 31, word: '犹如', phonetic: 'yóu rú', meaning: '好像、如同', unit_id: 9, grade_id: 4, subject_id: 8, version_id: 8, order_num: 11, created_at: now },
  { id: 32, word: '齐头并进', phonetic: 'qí tóu bìng jìn', meaning: '不分先后地一齐前进', unit_id: 9, grade_id: 4, subject_id: 8, version_id: 8, order_num: 12, created_at: now },
  { id: 33, word: '浩浩荡荡', phonetic: 'hào hào dàng dàng', meaning: '形容水势浩大', unit_id: 9, grade_id: 4, subject_id: 8, version_id: 8, order_num: 13, created_at: now },
  { id: 34, word: '飞奔', phonetic: 'fēi bēn', meaning: '飞快地跑', unit_id: 9, grade_id: 4, subject_id: 8, version_id: 8, order_num: 14, created_at: now },
];

export const wrongWords: WrongWord[] = [];

export const settings: Setting[] = [
  { id: '1', default_read_times: 3, default_interval_seconds: 5, updated_at: now },
];

export const userSettings: UserSetting[] = [];

export function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}