const ErrorRepository = require('../errorRepository');

describe('ErrorRepository', () => {
  let errorRepo;

  beforeEach(() => {
    errorRepo = new ErrorRepository();
  });

  test('Должен создаваться пустой репозиторий', () => {
    expect(errorRepo.errors).toBeInstanceOf(Map);
    expect(errorRepo.errors.size).toBe(0);
  });

  describe('Метод добавления ошибки addError', () => {
    test('должен добавляться числовой код ошибки и строковое описание', () => {
      errorRepo.addError(404, 'Not Found');
      errorRepo.addError(500, 'Internal Server Error');

      expect(errorRepo.errors.size).toBe(2);
      expect(errorRepo.errors.get(404)).toBe('Not Found');
      expect(errorRepo.errors.get(500)).toBe('Internal Server Error');
    });

    test('должно выдаваться сообщение об ошибке, если код не является числом', () => {
      expect(() => {
        errorRepo.addError('404', 'Not Found');
      }).toThrow('Код ошибки должен быть числом');

      expect(() => {
        errorRepo.addError(null, 'Not Found');
      }).toThrow('Код ошибки должен быть числом');

      expect(() => {
        errorRepo.addError(undefined, 'Not Found');
      }).toThrow('Код ошибки должен быть числом');
    });

    test('должно выдаваться сообщение об ошибке, если описание ошибки не является строкой', () => {
      expect(() => {
        errorRepo.addError(404, 123);
      }).toThrow('Описание ошибки должно быть строкой');

      expect(() => {
        errorRepo.addError(500, null);
      }).toThrow('Описание ошибки должно быть строкой');

      expect(() => {
        errorRepo.addError(400, { message: 'Bad Request' });
      }).toThrow('Описание ошибки должно быть строкой');
    });

    test('должно перезаписываться описание ошибки с одним кодом', () => {
      errorRepo.addError(404, 'Old Description');
      errorRepo.addError(404, 'New Description');

      expect(errorRepo.errors.size).toBe(1);
      expect(errorRepo.errors.get(404)).toBe('New Description');
    });
  });

  describe('Метод translate', () => {
    beforeEach(() => {
      errorRepo.addError(401, 'Unauthorized');
      errorRepo.addError(403, 'Forbidden');
      errorRepo.addError(503, 'Service Unavailable');
    });

    test('должно возвращаться правильное описание предопреленных кодов ошибок', () => {
      expect(errorRepo.translate(401)).toBe('Unauthorized');
      expect(errorRepo.translate(403)).toBe('Forbidden');
      expect(errorRepo.translate(503)).toBe('Service Unavailable');
    });

    test('должно возвращаться "Unknown error", если код ошибки не существует', () => {
      expect(errorRepo.translate(404)).toBe('Unknown error');
      expect(errorRepo.translate(0)).toBe('Unknown error');
      expect(errorRepo.translate(-1)).toBe('Unknown error');
      expect(errorRepo.translate(999)).toBe('Unknown error');
    });

    test('должны обрабатываться различные форматы кода ошибки', () => {
      // Добавляем специальные коды
      errorRepo.addError(0, 'Zero code error');
      errorRepo.addError(-1, 'Negative code error');
      errorRepo.addError(1.5, 'Float code error');

      expect(errorRepo.translate(0)).toBe('Zero code error');
      expect(errorRepo.translate(-1)).toBe('Negative code error');
      expect(errorRepo.translate(1.5)).toBe('Float code error');
      expect(errorRepo.translate(2.7)).toBe('Unknown error');
    });

    test('должно работать с пустым репозиторием', () => {
      const emptyRepo = new ErrorRepository();
      expect(emptyRepo.translate(404)).toBe('Unknown error');
      expect(emptyRepo.translate(500)).toBe('Unknown error');
    });
  });

  describe('интеграционные тесты', () => {
    test('должно работать с последовательностью различныз операций', () => {
      // Добавляем ошибки
      errorRepo.addError(100, 'Continue');
      errorRepo.addError(200, 'OK');
      errorRepo.addError(301, 'Moved Permanently');

      // Проверяем перевод
      expect(errorRepo.translate(100)).toBe('Continue');
      expect(errorRepo.translate(200)).toBe('OK');
      expect(errorRepo.translate(301)).toBe('Moved Permanently');
      expect(errorRepo.translate(404)).toBe('Unknown error');

      // Обновляем ошибку
      errorRepo.addError(200, 'Success');
      expect(errorRepo.translate(200)).toBe('Success');

      // Проверяем размер хранилища
      expect(errorRepo.errors.size).toBe(3);
    });

    test('должно работать с большими числами', () => {
      errorRepo.addError(999999, 'Custom large code error');
      errorRepo.addError(-999999, 'Custom negative large code error');

      expect(errorRepo.translate(999999)).toBe('Custom large code error');
      expect(errorRepo.translate(-999999)).toBe('Custom negative large code error');
      expect(errorRepo.translate(1000000)).toBe('Unknown error');
    });
  });
});