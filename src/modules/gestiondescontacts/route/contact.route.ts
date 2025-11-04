import * as express from 'express';
import { AddContact, getAllContact } from '../controller/contact.controller';

export const ContactRoutes= (router: express.Router) => {
    router.post('/api/contact', AddContact)
    router.get('/api/contacts', getAllContact)
}