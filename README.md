# MIO Finance — v2
Новая версия личного инвестиционного помощника. Старый Streamlit сохранён в app.py и ветке main.
## Локальный запуск
Python 3.12. Установить зависимости из requirements.txt.
Задать DJANGO_SECRET_KEY (случайная длинная строка), DJANGO_DEBUG=1 для локальной разработки.
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
Открыть http://127.0.0.1:8000/ .
## Размещение
В Amvera задать DJANGO_SECRET_KEY, DJANGO_ALLOWED_HOSTS (домен без https), DJANGO_CSRF_TRUSTED_ORIGINS (полный https URL), MIO_DB_PATH=/data/mio.sqlite3. Использовать один экземпляр приложения. Создать пользователя через консоль manage.py createsuperuser либо предусмотренный отдельно безопасный процесс инициализации.
Ветка разработки finance-v2. Не включать реальные данные, пароли, БД или токены в Git. Перед публикацией провести тестирование и проверить HTTPS, хранение и резервное копирование.
## Статус
Начальный каркас: вход, журнал операций через Django admin, мобильная главная, web manifest. Котировки, расчёт доходности, формы редактирования на главной, Apple PNG иконка, импорт брокерских отчётов и прогнозы — следующие этапы.
