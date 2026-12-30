

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from sqlalchemy import select

from database import SessionLocal
from models import Book



class CreateBook(BaseModel):
    title: str
    author: str



class UpdateBook(BaseModel):
    title: str | None = None
    author: str | None = None


app = FastAPI()
#мега имба

@app.get("/")
def hello():
    return {"message": "hello, MYYYYY APP"}


@app.get("/books")
def get_books():
    with SessionLocal() as session:
        db_books = session.scalars(select(Book).order_by(Book.id))
        return [{'id':book.id, 'title': book.title, 'author' : book.author} for book in db_books]


@app.get("/books/{book_id}")
def get_book_by_id(book_id: int):
    with SessionLocal() as session:
        book = session.get(Book, book_id)
        if (book is None):
            raise HTTPException(status_code = 404, detail = 'Книга не найдена')
        return {'id':book.id, 'title':book.title, 'author': book.author}


@app.post('/books', status_code=201)
def create_book(data: CreateBook):
    with SessionLocal() as session:
        book = Book(author = data.author, title = data.title)
        session.add(book)
        session.commit()
        session.refresh(book)
        return {'id':book.id, 'title':book.title, 'author': book.author}

@app.patch("/books/{book_id}")
def update_book(book_id: int, data: UpdateBook):
    with SessionLocal() as session:
        book = session.get(Book, book_id)
        if book is None:
            raise HTTPException(status_code = 404, detail = 'Книга не найдена')
        if (data.title is not None):
            book.title = data.title
        if (data.author is not None):
            book.author = data.author
        session.commit()
        session.refresh(book)
        return {'id':book.id, 'title':book.title, 'author': book.author}


@app.delete("/books/{book_id}")
def delete_book(book_id: int):
    with SessionLocal() as session:
        book  =session.get(Book, book_id)
        if (book is None):
            raise HTTPException(status_code = 404, detail = 'Книга не найдена')
        session.delete(book)
        session.commit()
        return {'message':'Книга удалена'}
