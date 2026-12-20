import type { Subject, SubjectData } from '@/types'
import { TOPIC_CONTENT, TASK_ENRICHMENT } from '@/lib/topic-content'

/** Исходный каталог КИМ: номера заданий и условия задач. */
const BASE_SUBJECTS_DATA: Record<Subject, SubjectData> = {
  math: {
    title: 'Математика ОГЭ (По номерам КИМ)',
    description: 'Официальные номера экзаменационных заданий ОГЭ по математике без дубликатов',
    icon: 'Calculator',
    topics: [
      {
        id: 'math-kim-1-5',
        subject: 'math',
        taskNumber: 1,
        title: 'Задания 1–5: Практические блоки (Листы, Шины, Участок, Печь, Квартира)',
        theoryMarkdown: `Официальная теория КИМ ОГЭ: Задания 1–5 (Реальная математика). В ОГЭ по математике первые 5 заданий объединены общим текстом-описанием реальной ситуации.`,
        tasks: [
          {
            id: 'm-k1-1',
            topicId: 'math-kim-1-5',
            questionText: 'По материалам ФИПИ (Листы бумаги):\nВ таблице даны размеры четырех листов бумаги.\n1: 297 x 210\n2: 420 x 297\n3: 1189 x 841\n4: 841 x 594\nУстановите соответствие между форматами А0, А1, А3, А4 и номерами листов. В ответ запишите последовательность четырех цифр для А0, А1, А3, А4 без пробелов:',
            correctAnswer: '3421',
            hints: ['А0 — самый большой (3), А1 — (4), А3 — (2), А4 — самый маленький (1)'],
            solutionText: 'А0 - 3, А1 - 4, А3 - 2, А4 - 1. Ответ: 3421.',
            difficulty: 'medium'
          }
        ]
      },
      {
        id: 'math-kim-6',
        subject: 'math',
        taskNumber: 6,
        title: 'Задание 6: Вычисления с обыкновенными и десятичными дробями',
        theoryMarkdown: `Теория: Задание 6 КИМ ОГЭ. Вычисления с дробями (сложение, вычитание, умножение, деление).`,
        tasks: [
          {
            id: 'm-k6-1',
            topicId: 'math-kim-6',
            questionText: 'Найдите значение выражения: 3/5 + 1/4',
            correctAnswer: '0.85',
            hints: ['Приведите к общему знаменателю 20'],
            solutionText: '12/20 + 5/20 = 17/20 = 0.85',
            difficulty: 'easy'
          }
        ]
      },
      {
        id: 'math-kim-7',
        subject: 'math',
        taskNumber: 7,
        title: 'Задание 7: Числовые прямые и координата',
        theoryMarkdown: `Теория: Задание 7 КИМ ОГЭ. Сравнение чисел, координатная прямая и оценки квадратных корней.`,
        tasks: [
          {
            id: 'm-k7-1',
            topicId: 'math-kim-7',
            questionText: 'Какое из чисел заключено между 3/7 и 4/7? Варианты: 1) 0.4, 2) 0.5, 3) 0.6, 4) 0.7. В ответ запишите номер правильного варианта:',
            correctAnswer: '2',
            hints: ['3/7 ≈ 0.428, 4/7 ≈ 0.571'],
            solutionText: '0.5 находится между ними. Ответ: 2.',
            difficulty: 'medium'
          }
        ]
      },
      {
        id: 'math-kim-8',
        subject: 'math',
        taskNumber: 8,
        title: 'Задание 8: Свойства степеней и квадратных корней',
        theoryMarkdown: `Теория: Задание 8 КИМ ОГЭ. Преобразование выражений, содержащих степени и корни.`,
        tasks: [
          {
            id: 'm-k8-1',
            topicId: 'math-kim-8',
            questionText: 'Найдите значение выражения (2^12) / (2^4 * 2^3)',
            correctAnswer: '32',
            hints: ['Сложите показатели в знаменателе'],
            solutionText: '2^(12 - 7) = 2^5 = 32.',
            difficulty: 'easy'
          }
        ]
      },
      {
        id: 'math-kim-9',
        subject: 'math',
        taskNumber: 9,
        title: 'Задание 9: Уравнения (линейные, квадратные, рациональные)',
        theoryMarkdown: `Теория: Задание 9 КИМ ОГЭ. Решение уравнений через дискриминант или теорему Виета.`,
        tasks: [
          {
            id: 'm-k9-1',
            topicId: 'math-kim-9',
            questionText: 'Решите уравнение x^2 - 5x + 6 = 0. Укажите меньший корень:',
            correctAnswer: '2',
            hints: ['Корни 2 и 3'],
            solutionText: 'Меньший корень равен 2.',
            difficulty: 'medium'
          }
        ]
      },
      {
        id: 'math-kim-10',
        subject: 'math',
        taskNumber: 10,
        title: 'Задание 10: Теория вероятностей',
        theoryMarkdown: `Теория: Задание 10 КИМ ОГЭ. Классическое определение вероятности: P = m / n.`,
        tasks: [
          {
            id: 'm-k10-1',
            topicId: 'math-kim-10',
            questionText: 'В фирме такси свободно 20 машин: 4 красных, 12 желтых и 4 зеленых. Найдите вероятность того, что приедет желтое такси.',
            correctAnswer: '0.6',
            hints: ['Разделите количество желтых на общее количество (12 / 20)'],
            solutionText: '12 / 20 = 0.6.',
            difficulty: 'easy'
          }
        ]
      },
      {
        id: 'math-kim-11',
        subject: 'math',
        taskNumber: 11,
        title: 'Задание 11: Графики функций',
        theoryMarkdown: `Теория: Задание 11 КИМ ОГЭ. Установление соответствия между графиками функций и формулами.`,
        tasks: [
          {
            id: 'm-k11-1',
            topicId: 'math-kim-11',
            questionText: 'Установите соответствие между графиками и формулами:\nА) y = 2/x\nБ) y = -2/x\nВ) y = 2x\nГрафики: 1) гипербола в 1 и 3 четвертях, 2) гипербола в 2 и 4 четвертях, 3) прямая. Ответ без пробелов:',
            correctAnswer: '123',
            hints: ['Положительный k дает 1 и 3 четверти (1)'],
            solutionText: 'А-1, Б-2, В-3. Ответ: 123.',
            difficulty: 'medium'
          }
        ]
      },
      {
        id: 'math-kim-12',
        subject: 'math',
        taskNumber: 12,
        title: 'Задание 12: Вычисления по формулам',
        theoryMarkdown: `Теория: Задание 12 КИМ ОГЭ. Подстановка числовых значений в формулы.`,
        tasks: [
          {
            id: 'm-k12-1',
            topicId: 'math-kim-12',
            questionText: 'Площадь параллелограмма S = a * b * sin(alpha). Найдите S, если a = 6, b = 7 и sin(alpha) = 1/2.',
            correctAnswer: '21',
            hints: ['S = 6 * 7 * (1/2)'],
            solutionText: 'S = 21.',
            difficulty: 'easy'
          }
        ]
      },
      {
        id: 'math-kim-13',
        subject: 'math',
        taskNumber: 13,
        title: 'Задание 13: Неравенства',
        theoryMarkdown: `Теория: Задание 13 КИМ ОГЭ. Решение линейных и квадратных неравенств.`,
        tasks: [
          {
            id: 'm-k13-1',
            topicId: 'math-kim-13',
            questionText: 'Укажите решение неравенства: 5x - 3(x + 2) >= 4. Варианты: 1) [5; +inf), 2) (-inf; 5], 3) [2; +inf). В ответ запишите номер варианта:',
            correctAnswer: '1',
            hints: ['2x >= 10 => x >= 5'],
            solutionText: 'Вариант №1.',
            difficulty: 'medium'
          }
        ]
      },
      {
        id: 'math-kim-14',
        subject: 'math',
        taskNumber: 14,
        title: 'Задание 14: Прогрессии',
        theoryMarkdown: `Теория: Задание 14 КИМ ОГЭ. Арифметическая и геометрическая прогрессии.`,
        tasks: [
          {
            id: 'm-k14-1',
            topicId: 'math-kim-14',
            questionText: 'В арифметической прогрессии a_1 = 3, разность d = 4. Найдите четвертый член прогрессии a_4.',
            correctAnswer: '15',
            hints: ['a_4 = a_1 + 3 * d'],
            solutionText: 'a_4 = 3 + 12 = 15.',
            difficulty: 'easy'
          }
        ]
      }
    ]
  },
  physics: {
    title: 'Физика ОГЭ (По номерам КИМ)',
    description: 'Официальные номера экзаменационных заданий КИМ ОГЭ по физике без дубликатов',
    icon: 'Zap',
    topics: [
      {
        id: 'phys-kim-1',
        subject: 'physics',
        taskNumber: 1,
        title: 'Задание 1: Физические понятия, величины и приборы',
        theoryMarkdown: `Теория: Задание 1 КИМ ОГЭ. Физические понятия, единицы и измерительные приборы.`,
        tasks: [
          {
            id: 'p-k1-1',
            topicId: 'phys-kim-1',
            questionText: 'Установите соответствие между понятиями и примерами:\nА) физическая величина\nБ) единица величины\nВ) прибор\nПримеры: 1) траектория, 2) скорость, 3) литр, 4) измерительный цилиндр. Ответ без пробелов:',
            correctAnswer: '234',
            hints: ['А - скорость (2)', 'Б - литр (3)', 'В - измерительный цилиндр (4)'],
            solutionText: 'А-2, Б-3, В-4. Ответ: 234.',
            difficulty: 'easy'
          }
        ]
      },
      {
        id: 'phys-kim-2',
        subject: 'physics',
        taskNumber: 2,
        title: 'Задание 2: Кинематика',
        theoryMarkdown: `Теория: Задание 2 КИМ ОГЭ. Расчет пути, скорости и времени.`,
        tasks: [
          {
            id: 'p-k2-1',
            topicId: 'phys-kim-2',
            questionText: 'Автомобиль движется со скоростью 20 м/с. Какой путь он пройдет за 10 секунд? (в метрах)',
            correctAnswer: '200',
            hints: ['s = v * t'],
            solutionText: 's = 200 м.',
            difficulty: 'easy'
          }
        ]
      },
      {
        id: 'phys-kim-3',
        subject: 'physics',
        taskNumber: 3,
        title: 'Задание 3: Масса и плотность',
        theoryMarkdown: `Теория: Задание 3 КИМ ОГЭ. Расчет массы и объема (m = rho * V).`,
        tasks: [
          {
            id: 'p-k3-1',
            topicId: 'phys-kim-3',
            questionText: 'Какова масса алюминиевой детали объемом 0.05 м³? Плотность алюминия 2700 кг/м³. (в кг)',
            correctAnswer: '135',
            hints: ['m = rho * V'],
            solutionText: 'm = 135 кг.',
            difficulty: 'medium'
          }
        ]
      },
      {
        id: 'phys-kim-4',
        subject: 'physics',
        taskNumber: 4,
        title: 'Задание 4: Давление',
        theoryMarkdown: `Теория: Задание 4 КИМ ОГЭ. Гидростатическое давление.`,
        tasks: [
          {
            id: 'p-k4-1',
            topicId: 'phys-kim-4',
            questionText: 'Чему равно гидростатическое давление воды на глубине 2 метра? Плотность 1000 кг/м³, g = 10 Н/кг. (в Паскалях)',
            correctAnswer: '20000',
            hints: ['p = rho * g * h'],
            solutionText: 'p = 20000 Па.',
            difficulty: 'easy'
          }
        ]
      },
      {
        id: 'phys-kim-5',
        subject: 'physics',
        taskNumber: 5,
        title: 'Задание 5: Работа и механическая энергия',
        theoryMarkdown: `Теория: Задание 5 КИМ ОГЭ. Потенциальная и кинетическая энергия.`,
        tasks: [
          {
            id: 'p-k5-1',
            topicId: 'phys-kim-5',
            questionText: 'Тело массой 2 кг падает с высоты 5 метров. Чему была равна его потенциальная энергия? g = 10 Н/кг (в Джоулях)',
            correctAnswer: '100',
            hints: ['Ep = m * g * h'],
            solutionText: 'Ep = 100 Дж.',
            difficulty: 'easy'
          }
        ]
      },
      {
        id: 'phys-kim-6',
        subject: 'physics',
        taskNumber: 6,
        title: 'Задание 6: Тепловые явления',
        theoryMarkdown: `Теория: Задание 6 КИМ ОГЭ. Количество теплоты (Q = c * m * delta_t).`,
        tasks: [
          {
            id: 'p-k6-1',
            topicId: 'phys-kim-6',
            questionText: 'Какое количество теплоты необходимо для нагревания воды массой 2 кг от 20 до 70 °C? c = 4200 Дж/(кг*°C). (в Джоулях)',
            correctAnswer: '420000',
            hints: ['Q = c * m * delta_t'],
            solutionText: 'Q = 420000 Дж.',
            difficulty: 'medium'
          }
        ]
      },
      {
        id: 'phys-kim-7',
        subject: 'physics',
        taskNumber: 7,
        title: 'Задание 7: Электрические явления',
        theoryMarkdown: `Теория: Задание 7 КИМ ОГЭ. Закон Ома (I = U / R).`,
        tasks: [
          {
            id: 'p-k7-1',
            topicId: 'phys-kim-7',
            questionText: 'Чему равна сила тока в резисторе сопротивлением 20 Ом при напряжении 100 В? (в Амперах)',
            correctAnswer: '5',
            hints: ['I = U / R'],
            solutionText: 'I = 5 А.',
            difficulty: 'easy'
          }
        ]
      },
      {
        id: 'phys-8',
        subject: 'physics',
        taskNumber: 8,
        title: 'Задание 8: Магнитное поле',
        theoryMarkdown: `Теория: Задание 8 КИМ ОГЭ. Сила Ампера и правило левой руки.`,
        tasks: [
          {
            id: 'p-k8-1',
            topicId: 'phys-8',
            questionText: 'Проводник с током в магнитном поле. Направление тока по Ox, линии индукции по Oy. Куда направлена сила Ампера (Oz на нас)? В ответ напишите ось:',
            correctAnswer: 'Oz',
            hints: ['Правило левой руки'],
            solutionText: 'Ось Oz.',
            difficulty: 'hard'
          }
        ]
      },
      {
        id: 'phys-9',
        subject: 'physics',
        taskNumber: 9,
        title: 'Задание 9: Световые явления',
        theoryMarkdown: `Теория: Задание 9 КИМ ОГЭ. Законы отражения и преломления света.`,
        tasks: [
          {
            id: 'p-k9-1',
            topicId: 'phys-9',
            questionText: 'Угол между падающим лучом и зеркалом равен 30°. Чему равен угол отражения света? (в градусах)',
            correctAnswer: '60',
            hints: ['Угол падения = 90 - 30 = 60°'],
            solutionText: '60 градусов.',
            difficulty: 'medium'
          }
        ]
      },
      {
        id: 'phys-10',
        subject: 'physics',
        taskNumber: 10,
        title: 'Задание 10: Квантовая физика',
        theoryMarkdown: `Теория: Задание 10 КИМ ОГЭ. Радиоактивный распад.`,
        tasks: [
          {
            id: 'p-k10-1',
            topicId: 'phys-10',
            questionText: 'Ядро атома претерпело альфа-распад. Как изменилось массовое число ядра? (Напишите например: уменьшилось на 4)',
            correctAnswer: 'уменьшилось на 4',
            hints: ['Альфа-частица имеет массовое число 4'],
            solutionText: 'уменьшилось на 4.',
            difficulty: 'easy'
          }
        ]
      }
    ]
  }
}

function enrichSubject(subject: SubjectData): SubjectData {
  return {
    ...subject,
    topics: subject.topics.map((topic) => ({
      ...topic,
      theoryMarkdown: TOPIC_CONTENT[topic.id]?.theoryMarkdown ?? topic.theoryMarkdown,
      workedExample: TOPIC_CONTENT[topic.id]?.workedExample,
      tasks: topic.tasks.map((task) => ({ ...task, ...TASK_ENRICHMENT[task.id] })),
    })),
  }
}

/** Каталог с полной теорией, разборами и шпаргалками к задачам. */
export const SUBJECTS_DATA: Record<Subject, SubjectData> = {
  math: enrichSubject(BASE_SUBJECTS_DATA.math),
  physics: enrichSubject(BASE_SUBJECTS_DATA.physics),
}
