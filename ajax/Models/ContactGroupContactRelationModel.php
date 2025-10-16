<?php
require_once 'BaseModel.php';

class ContactGroupContactRelationModel extends BaseModel
{
    protected string $table = 'contactgroup_contact_relation';

    public function __construct()
    {
        parent::__construct('centreon');
    }
}
