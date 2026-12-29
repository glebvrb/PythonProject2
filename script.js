console.log('script подключён');

let notes = [     //ГЛАВНЫЙ МАССИВ ЗАМЕТОК ТУТ ВСЕ КАК ОБЬЕКТЫ
    {
        id: 0, //НОМЕР В 0-ИНДЕКСАЦИИ
        category: 'Учёба', //КАТЕГОРИЯ
        time: '10:30', //ВРЕМЯ
        text: 'Повторить конспекты по математике', //ТЕКСТ ЗАМЕТКИ
        data: 'Сегодня'

    },
    {
        id: 1,
        category: 'Личное',
        time: '18:15',
        text: 'Купить продукты по списку',
        data: 'Вчера'
    },
    {
        id: 2,
        category: 'Работа',
        time: '8:00',
        text: 'Обсудить детали проекта на созвоне',
        data: 'Сегодня'
    }
];
let idOfNote = 3;
let savedIndex = -1;
let editingNoteid = -1;
let isLoading = false;
let loadError = '';
const addNoteEl = document.querySelector('.save_note'); //кнопка добавить заметку 
const textNoteEl = document.querySelector('.note_enter'); //то что ввели в большом поле для заметок
const deleteBtnMain = document.querySelector('.delete_note_button'); //кнопка удалить заметку над ней ставятся новые
const categoryOfNote = document.querySelector('.select_note_type'); //окошко с выбором типа заметок
const timeOfNote = document.querySelector('.input_time_note'); //время сохранения заметки
const notesList = document.querySelector('.notes_list'); // список заметок всех
const dateOfNote = document.querySelector('.data_of_note'); //дату которую ввели(сегодня, вчера или другая)
const statusBox = document.querySelector('.status_box'); //для вывода "загружается" или "повторить"
const loadApiButton = document.querySelector('.load_api_button'); //кнопка загрузить заметки с интернете
const addNoteNo = document.querySelector('.save_note_no'); //кнопка отмена - сбрасывает все поля ввода
const titleBlock = document.querySelector('.title_block'); //самое начало "заметки ваш личный..."
const underTitleEl = document.querySelector('.under_title'); //надпись ваш личный органайзер заметок /x заметок

/*ВЕШАЕМ СЛУШАТЕЛЬ НА КНОПКУ ЗАГРУЗИТЬ С ИНТЕРНЕТЕ*/
loadApiButton.addEventListener('click', function(){
    loadNotedFromApi();
})

/*ВЕШАЕМ СЛУШАТЕЛЬ НА КНОПКУ ОТМЕНА*/
addNoteNo.addEventListener('click', function(){
    categoryOfNote.selectedIndex = 0; //очищаем выбор категории (учеба работа личное)
    textNoteEl.value = ''; // и очищаем ввод поля с заметкой
    timeOfNote.value = ''; // и время введеное очищаем
    dateOfNote.value = ''; //и дату очищаем введенную
    if (editingNoteid!==-1) {
        addNoteEl.textContent = '+ Добавить заметку'
        editingNoteid = -1;
    }
})

/*СОЗДАНИЕ КАРТОЧКИ ГЛАВНЫЙ ПОМОЩНИК*/
function createElement(tagName, className, text) { //функция-помощник для быстрого создания любого тега с классом и текстом
    const element = document.createElement(tagName); //создаём пустой html-тег
    if (className) { //если передали название класса то вешаем его на тег
        element.className = className;
    }
    if (text) { //если передали текст то записываем его внутрь тега
        element.textContent = text;
    }
    return element; //возвращаем готовый собранный элемент
}
/*ВЫВОД ВСЕХ ЗАМЕТОК ПОСЛЕ КАЖДОЙ НОВОЙ*/
function renderNotes() {
    notesList.innerHTML = '';

    for (let i=0; i<notes.length; i++) {
        notesList.appendChild(createFullNote(notes[i]));
    }
    underTitleEl.textContent = 'Ваш личный органайзер заметок / '+notes.length+' '+inclinationWordNotes(notes.length);

}
/*ЛОВИМ КЛИК КНОПКИ ДОБАВИТЬ ЗАМЕТКУ*/
addNoteEl.addEventListener('click', function() { //ловим клик по кнопке добавить заметку
    const textNote = textNoteEl.value.trim(); //забираем текст который пользователь написал в поле
    const category_input = categoryOfNote.options[categoryOfNote.selectedIndex].textContent.trim(); //достаём текст выбранной категории 
    const time_of_note = timeOfNote.value.trim(); //и достаем время которое написал юзер
    const data_of_note = dateOfNote.value.trim();  // и дату
    if (categoryOfNote.selectedIndex === 0) {
        categoryOfNote.focus();
        return;
}
if (!textNote) {
    textNoteEl.focus();
    return;
}
if (!time_of_note) {
    timeOfNote.focus();
    return;
}
if (!data_of_note) {
    dateOfNote.focus();
    return;
}
    if (editingNoteid===-1) {
    
    
    const note = {id:idOfNote, category:category_input, time: time_of_note, text:textNote, data:data_of_note};
    notes.push(note);
    idOfNote+=1;
    }
    else {
        
        for (let i=0; i<notes.length; i++) {
            const NOTE = notes[i];
            if (NOTE.id === editingNoteid) {
                NOTE.text = textNoteEl.value.trim();
                NOTE.data = dateOfNote.value.trim();
                NOTE.time = timeOfNote.value.trim();
                NOTE.category = categoryOfNote.options[categoryOfNote.selectedIndex].textContent.trim();
                savedIndex = i;
                break;
            }
        }
        editingNoteid = -1;
        addNoteEl.textContent = '+ Добавить заметку';
    }
    categoryOfNote.selectedIndex = 0; //очищаем выбор категории (учеба работа личное)
    textNoteEl.value = ''; // и очищаем ввод поля с заметкой
    timeOfNote.value = ''; // и время введеное очищаем
    dateOfNote.value = ''; //и дату очищаем введенную
    renderNotes();
    if (savedIndex!==-1) {
        notesList.children[savedIndex].scrollIntoView({ behavior: 'smooth', block: 'center' });
        savedIndex = -1;
    }
    

});
/*СБОР КАРТОЧКИ ЗАМЕТКИ И ДОБАВЛЕНИЕ ЕЕ В СПИСОК ЗАМЕТОК notes*/
function createFullNote (note) { //функция которая собирает всю карточку заметки и кидает её на страницу
    const card = createElement('div', 'note_and_info'); //создаём главную коробку для всей карточки заметки
    const note_time_category_delete = createElement('div', 'notes'); //создаём верхнюю строчку внутри карточки где лежат категория время и корзина
    let noteClass = 'note_1'; //класс цвета для категории по умолчанию (синий для учёбы)
    if (note.category==='Личное') { //меняем класс цвета если выбрали личное
        noteClass = 'note_12';
    }
    if (note.category==='Работа') { //меняем класс цвета если выбрали работу
        noteClass = 'note_13';
    }
    const category_of_note = createElement('div', noteClass, note.category); //создаём цветной плашку-блок с названием категории
    const time_of_note1 = createElement('div', 'note_2',note.data+', '+note.time); //создаём блок со временем создания заметки
    const categoryAndTime = createElement('div', 'note_1_str'); //создаём обёртку чтобы категория и время стояли рядом слева
    const deleteAndEdit = createElement('div', 'delete_and_edit'); //создаем обертку чтобы удалить и редактировать стояли рядом
    const edit = createElement('button', 'edit_note', '✏️'); //создаем кнопку редактирования
    const deleteBtn = createElement('button', 'delete', '🗑️'); //создаём кнопку удаления с корзинкой

    categoryAndTime.appendChild(category_of_note); //кладём категорию в левую обёртку
    categoryAndTime.appendChild(time_of_note1); //кладём время в левую обёртку туда же
    deleteAndEdit.appendChild(edit); //кладем кнопку редактировать в обертку
    deleteAndEdit.appendChild(deleteBtn); //кладем кнопку удалить в обертку

    /*ВЕШАЕМ НА КНОПКУ КОРЗИНЫ УДАЛЕНИЕ*/
    deleteBtn.addEventListener('click', function(){
        for (let i=0; i<notes.length; i++) {
            if (notes[i].id === note.id) {
                notes.splice(i,1);
            }
        }
        renderNotes();
    })
    /*И НА КНОПКУ КАРАНДАША РЕДАКТИРОВАНИЕ*/
    edit.addEventListener('click', function() {
        titleBlock.scrollIntoView({behavior: 'smooth'});
        textNoteEl.focus();
        textNoteEl.value = note.text;
        timeOfNote.value = note.time;
        dateOfNote.value = note.data;
        let nashli = false;
        for (let i=0; i<categoryOfNote.options.length; i++) {
            if (categoryOfNote.options[i].textContent.trim() === note.category) {
                categoryOfNote.selectedIndex = i;
                nashli = true;
                break;
            }
        }
        if (!nashli) {
            categoryOfNote.selectedIndex = 0;
        }
        editingNoteid = note.id;
        addNoteEl.textContent = '💾 Сохранить';
    })

    note_time_category_delete.appendChild(categoryAndTime); //закидываем левую часть (категория + время) в верхнюю строку
    note_time_category_delete.appendChild(deleteAndEdit);//и корзину и карандашик рядом
    card.appendChild(note_time_category_delete); //вставляем собранную верхнюю строку в главную карточку

    const textOfNote = createElement('p', 'note_info', note.text);
    card.appendChild(textOfNote); //вставляем текст заметки в карточку под верхнюю строку
    return card; //возвращаем готовую карточку
}

/*ВЕШАЕМ НАДПИСЬ ЗАГРУЗКА ЗАМЕТОК ПРИ ЗАГРУЗКЕ ИЛИ КНОПКУ ПОВТОРИТЬ ЕСЛИ ЧТО ТО ПОШЛО НЕ ТАК*/
function updateStatus() {
    statusBox.innerHTML = '';   //очищаем экран он прошлого
    if (isLoading) {
        statusBox.appendChild(createElement('div', 'loader'));
        statusBox.appendChild(createElement('p', 'writing_loading', 'Идёт загрузка...'));  //рисуем значок и надпись загрузка
        return;
    }
    if (loadError) {
        statusBox.appendChild(createElement('p', 'writing_loading', loadError)); //надписи ошибка

        const retryButton = createElement('button', 'repeat_button', 'Повторить');//и кнопка

        retryButton.addEventListener('click', function() { //добавляем слушатель кнопки повторить
            loadNotedFromApi();
        })
        statusBox.appendChild(retryButton); //и рисуем её на экране
    }
}

async function loadNotedFromApi() {
    isLoading = true;
    loadError = '';
    updateStatus();
    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=5');
        if (!response.ok) {
            throw new Error ('Сервер ответил' + response.status);
        }
        const data = await response.json();
        //убираем уже загруженные
        for (let i = notes.length - 1; i >= 0; i--) {
            if (notes[i].fromApi) {
                notes.splice(i,1);
            } 
        }
        for (let i=0; i<data.length; i++) {
            const NOTE = data[i];
            notes.push({id:idOfNote, category:NOTE.id, time:'0:00', text:NOTE.title, data:'01.01.2027', fromApi : true});
            idOfNote+=1;
        }
        isLoading = false; //я забыл про это что будет если это не дописать нашел бы я этот баг быстро или нет потом??
        updateStatus();
        renderNotes();
    }    
    catch (error) {
        loadError = 'Не удалось загрузить заметки из API, показаны только сохранённые заметки';
        isLoading = false;
        updateStatus();
        
    }
    
    
}
/*ФУНКЦИЯ ДЛЯ СКЛОНЕНИЯ СЛОВА ЗАМЕТКА ВО МНОЖЕСТВЕННОМ ЧИСЛЕ*/
function inclinationWordNotes(a) {
    if (a%100 >=11 && a%100<=14) {
        return 'заметок';
    } 
    else if (a%10===1) {
        return 'заметка';
    }
    else if (a%10>=2 && a%10<=4) {
        return 'заметки';
    }
    else {
        return 'заметок';
    }
}

renderNotes(); //НЕ СТИРАТЬ!!!
