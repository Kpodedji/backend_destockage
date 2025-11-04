// import { EntitySubscriberInterface, EventSubscriber, InsertEvent, RecoverEvent, RemoveEvent, SoftRemoveEvent, TransactionCommitEvent, TransactionRollbackEvent, TransactionStartEvent, UpdateEvent } from 'typeorm';
// import { JournalOperation } from '../gestiondesutilisateurs/entity/journalOperation';
// const os = require('os');
// import { myDataSource } from '../../configs/data-source';
// import { JournalConnexion } from '../gestiondesutilisateurs/entity/journalConnexion';
// import { Menu } from '../gestiondesmenus/entity/Menu';
// import { User } from '../gestiondesutilisateurs/entity/user.entity';


// @EventSubscriber()
// export class TableSubscriber implements EntitySubscriberInterface {

//     getIpAddress() {
//         const interfaces = os.networkInterfaces();
      
//         for (const name of Object.keys(interfaces)) {
//           for (const iface of interfaces[name]) {
//             if (iface.family === 'IPv4' && !iface.internal) {
//               return iface.address;
//             }
//           }
//         }
      
//         return 'localhost';
//     }

//     getMacAddress() {
//         const interfaces = os.networkInterfaces();
      
//         for (const name of Object.keys(interfaces)) {
//           for (const iface of interfaces[name]) {
//             if (!iface.internal) {
//               return iface.mac;
//             }
//           }
//         }
      
//         return null;
//     }

//     async generalFunction(event: any, action: string, contenu = null) { 
//         if (event.entity instanceof JournalOperation || event.entity instanceof JournalConnexion || event.entity instanceof Menu) {
//             return;
//         }else{
//             let user = null;
//             if(event.entity.userCreation != null) { 
//                  user = await myDataSource.getRepository(User).findOne({ where: { id: event.entity.userCreation } });
//             };
//             const journal = new JournalOperation();
//             journal.entityName = event.metadata.tableName;
//             journal.userId = (event.entity.userCreation  && event.entity.userCreation) ? event.entity.userCreation : 0 ;
//             journal.entityId = (event.entity && event.entity.id) ? event.entity.id : 0;
//             journal.userName = user != null ? user.nomComplet : '';
//             journal.createdAt = new Date();
//             journal.addressMac = this.getMacAddress();
//             journal.addressIP = this.getIpAddress();
//             journal.action = action;
//             journal.contenu = (contenu != null) ? JSON.stringify(contenu) : '';
//             myDataSource.getRepository(JournalOperation).save(journal);
//         }
//     }


//     /**
//      * Called after entity is loaded.
//      */
//     afterLoad(entity: any) {
//         //
//     }


//     /**
//      * Called after entity insertion.
//      */
//     afterInsert(event: InsertEvent<any>) {
//         const action = `Création de l'enregistrement  ${event.entity.id} dans la table  ${event.metadata.tableName}`;
//         this.generalFunction(event, action);
//     }


//     /**
//      * Called after entity update.
//      */
//     afterUpdate(event: UpdateEvent<any>) {
//         if (!event.entity) {
//             console.error('event.entity is undefined');
//             return;
//         }
//         const contenu = event.databaseEntity;
//         const action = `Modification de l'enregistrement  ${event.entity.id} dans la table  ${event.metadata.tableName}`;
//         this.generalFunction(event, action, contenu);
//     }


//     /**
//      * Called after entity removal.
//      */
//     afterSoftRemove(event: SoftRemoveEvent<any>) {
//         const contenu = event.databaseEntity;
//         const action = `Suppression de l'enregistrement  ${event.entityId} dans la table  ${event.metadata.tableName}`;
//         this.generalFunction(event, action, contenu);
//     }


//     /**
//      * Called after entity recovery.
//      */
//     afterRecover(event: RecoverEvent<any>) {
//         //
//     }

//     /**
//      * Called before transaction start.
//      */
//     beforeTransactionStart(event: TransactionStartEvent) {
//         //
//     }

//     /**
//      * Called after transaction start.
//      */
//     afterTransactionStart(event: TransactionStartEvent) {
//         //
//     }

//     /**
//      * Called before transaction commit.
//      */
//     beforeTransactionCommit(event: TransactionCommitEvent) {
//         //
//     }

//     /**
//      * Called after transaction commit.
//      */
//     afterTransactionCommit(event: TransactionCommitEvent) {
//         //
//     }

//     /**
//      * Called before transaction rollback.
//      */
//     beforeTransactionRollback(event: TransactionRollbackEvent) {
//         //
//     }

//     /**
//      * Called after transaction rollback.
//      */
//     afterTransactionRollback(event: TransactionRollbackEvent) {
//         //
//     }

    
// }